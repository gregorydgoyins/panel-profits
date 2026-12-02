#!/usr/bin/env python3
"""
PANEL PROFITS & THE FOUR-COLOR VAULT
Intelligent Audio Condenser & 1080p Broadcast Stitcher (Production Edition)

Zero third-party fragile installs (pure NumPy + OpenAI Whisper API + macOS FFmpeg VideoToolbox):
1. Transcribes each ~55-min NotebookLM audio track with sentence & word timestamps
   (cached locally in podcast_pipeline/transcript_cache/).
2. Scores every spoken segment by semantic density & mandatory anchor rules:
   - LOCKS & KEEPS 100% of:
       * Opening 90 seconds (Cold Open / hook) & Closing 90 seconds (Outro)
       * Every URL & live-read anchor (/podcasts, /beta, /book, /donate)
       * Midpoint break out-cue and re-entry lines
       * High-density factual/historical/quant segments (names, dates, formulas,
         equations, metrics 01-20, specific comic issues & auction comps)
   - AUTO-CUTS:
       * Redundant recap loops (segments with high TF-IDF cosine similarity >= 0.42
         to already-kept segments)
       * Low-density conversational filler until each half hits ~24.0 minutes
         (~48-50 minutes per complete episode).
3. Splices kept audio segments cleanly with 40ms cosine crossfades (zero clicks/pops)
   and writes a full timestamped _cut_log.txt report for each half.
4. Stitches the final 1080p broadcast timeline per episode:
   - Intro:      8.0s full SEASON_1_THEME_MUSIC.wav -> smooth cosine duck under Condensed Part 1
   - Act I:      Condensed Part 1 audio cleanly to its end
   - Break:      Clean hard cut into 01_CBSE_30s_Cinematic_Trading_Floor_Opener.mp4 (1080p video + audio)
   - Stinger:    2.0s SEASON_1_THEME_MUSIC.wav stinger -> smooth duck into Condensed Part 2
   - Act II:     Condensed Part 2 audio cleanly to its end
   - Outro:      10.0s swell of SEASON_1_THEME_MUSIC.wav resolving cleanly on its real final chord
   - Outputs:    1080p master .mp4 (with studio console + live audio waveform), broadcast .mp3,
                 and timestamped .txt cut logs.
"""
import argparse
import concurrent.futures
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
import uuid
import wave
from collections import Counter
from pathlib import Path

import numpy as np

# Import studio canvas + midpoint commercial + Supabase upload helpers from produce_broadcast_show.py
sys.path.insert(0, str(Path(__file__).resolve().parent))
import produce_broadcast_show as pbs

# ==============================================================================
# CONFIGURATION — WIRED TO CANONICAL LOCAL PATHS
# ==============================================================================
FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
APP_ROOT = Path("/Users/macuser/Documents/anti gravity panel profits/panel-profits")
CANON = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY")
WORK_DIR = CANON / "PODCAST_CONDENSED_PIPELINE"
OUTPUT_DIR = WORK_DIR / "final_broadcast"
CACHE_DIR = WORK_DIR / "transcript_cache"

THEME_S1 = CANON / "THEME_MUSIC" / "SEASON_1_THEME_MUSIC.wav"
THEME_S2 = CANON / "THEME_MUSIC" / "SEASON_2_THEME_MUSIC.wav"
MIDPOINT_COMMERCIAL = CANON / "CBSE_OFFICIAL_MARKETING_ASSETS" / "01_CBSE_30s_Cinematic_Trading_Floor_Opener.mp4"

SR = 44100
TARGET_SECONDS_PER_HALF = 24 * 60  # 24 minutes per half (~48-50 min total episode)
CROSSFADE_MS = 40                  # Smooth 40ms cosine crossfade between cuts
SIMILARITY_CUT_THRESHOLD = 0.42    # Drops repetitive restatements above this cosine similarity

ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
OPENAI_KEY = ENV["OPENAI_API_KEY"]

STOP_WORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "as", "at",
    "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can", "could",
    "did", "do", "does", "doing", "down", "during", "each", "few", "for", "from", "further", "had", "has",
    "have", "having", "he", "her", "here", "hers", "herself", "him", "himself", "his", "how", "i", "if",
    "in", "into", "is", "it", "its", "itself", "just", "know", "like", "me", "more", "most", "my", "myself",
    "no", "nor", "not", "now", "of", "off", "oh", "okay", "on", "once", "only", "or", "other", "our", "ours",
    "ourselves", "out", "over", "own", "really", "right", "same", "she", "should", "so", "some", "such",
    "than", "that", "the", "their", "theirs", "them", "themselves", "then", "there", "these", "they", "this",
    "those", "through", "to", "too", "under", "until", "up", "very", "was", "we", "well", "were", "what",
    "when", "where", "which", "while", "who", "whom", "why", "will", "with", "would", "yeah", "yes", "you",
    "your", "yours", "yourself", "yourselves",
}

DEFAULT_EPISODES = {
    "EP01_Prologue_Valhalla_of_American_Gods": {
        "id": "EP01_Prologue_Valhalla_of_American_Gods",
        "code": "S1 · EP 01",
        "season": 1,
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 1 PREMIERE  ·  EPISODE 01 OF 24",
        "top_right": "SEASON 1 · EPISODE 01 · THE VALHALLA OF AMERICAN GODS",
        "title": "The Valhalla of American Gods",
        "subtitle": "Book One Prologue · $15M Action #1, Survival Math, Lignin Fire & 1954 Bonfires",
        "book_credit": "Book One: Panel Profits — The Architecture of Sequential Art Equities",
        "part1": Path("/Users/macuser/Downloads/How_Action_Comics_Hit_15_Million.m4a"),
        "part2": Path("/Users/macuser/Downloads/The_Invisible_Fire_Inside_Rare_Comics.m4a"),
        "video_obj": "s1-ep01.mp4",
        "audio_obj": "s1-ep01-from-newsprint-relics-to-the-room-test.mp3",
    },
    "EP02_Ch01_The_Room_Test": {
        "id": "EP02_Ch01_The_Room_Test",
        "code": "S1 · EP 02",
        "season": 1,
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 1  ·  EPISODE 02",
        "top_right": "SEASON 1 · EPISODE 02 · THE ROOM TEST",
        "title": "The Room Test: Twenty Lenses of Value",
        "subtitle": "Book One Chapter 1 · The Hand-Turkey Problem, 20-Lens BDAI & Museum Parity",
        "book_credit": "Book One: Panel Profits — The Architecture of Sequential Art Equities",
        "part1": Path("/Users/macuser/Downloads/A_Fine_Art_Framework_for_Comics.m4a"),
        "part2": Path("/Users/macuser/Downloads/Why_Comic_Books_Belong_Beside_Rembrandt.m4a"),
        "video_obj": "s1-ep02-room-test.mp4",
        "audio_obj": "s1-ep02-room-test.mp3",
    },
}

# Mandatory keywords/anchors that are NEVER cut
MUST_KEEP_PATTERNS = [
    r"comicbookstockexchange",
    r"/beta",
    r"/podcasts",
    r"/book",
    r"/donate",
    r"q1\s*2027",
    r"private\s*beta",
    r"flight\s*simulator",
    r"goyins|goyens|goins|goines|goyan",
    r"four[- ]color\s*vault",
    r"panel\s*profits",
    r"hold\s*that\s*thought",
    r"welcome\s*back",
    r"sixty\s*seconds",
    r"metric\s*(0?\d|1\d|20)",
    r"equation\s*0\.[12]",
    r"hand[- ]turkey",
    r"action\s*comics",
    r"amazing\s*fantasy",
    r"phantom\s*lady",
    r"blackbeard",
    r"sheldon",
    r"morelli",
    r"akerlof",
    r"benjamin",
]

HIGH_VALUE_TERMS = [
    "1938", "1954", "1973", "1986", "2000", "2026", "2027",
    "siegel", "shuster", "kirby", "ditko", "baker", "kane", "finger",
    "lee", "gaines", "wertham", "kefauver", "seuling", "overstreet",
    "monet", "warhol", "lichtenstein", "banksy", "basquiat", "rembrandt",
    "vermeer", "caravaggio", "hokusai", "van eyck", "bosch", "goya",
    "cgc", "cbcs", "pcgs", "ngc", "census", "float", "liquidity",
    "lignin", "cellulose", "firewall", "anchoring", "provenance",
    "autographic", "allographic", "pressing", "restoration", "watchmen",
    "maus", "spider-man", "superman", "batman", "spawn", "million", "percent",
]


# ==============================================================================
# STEP 1: TRANSCRIBE WITH SENTENCE-LEVEL TIMESTAMPS (OPENAI WHISPER-1 API)
# ==============================================================================
def _whisper_chunk(mp3_path: Path) -> dict:
    boundary = f"----WB{uuid.uuid4().hex}"
    fields = [
        ("model", "whisper-1"),
        ("response_format", "verbose_json"),
        ("language", "en"),
        ("timestamp_granularities[]", "segment"),
    ]
    parts = [
        f'--{boundary}\r\nContent-Disposition: form-data; name="{n}"\r\n\r\n{v}\r\n'.encode("utf8")
        for n, v in fields
    ]
    parts.append(
        f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{mp3_path.name}"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode("utf8")
        + mp3_path.read_bytes()
        + b"\r\n"
    )
    parts.append(f"--{boundary}--\r\n".encode("utf8"))
    body = b"".join(parts)
    req = urllib.request.Request(
        "https://api.openai.com/v1/audio/transcriptions",
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {OPENAI_KEY}",
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "Content-Length": str(len(body)),
        },
    )
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=240) as resp:
                return json.loads(resp.read().decode("utf8"))
        except Exception as e:
            if attempt == 4:
                raise
            print(f"  [WHISPER RETRY {attempt+1}] {mp3_path.name}: {e}", flush=True)
            time.sleep(4 * (attempt + 1))


def transcribe_audio(audio_path: Path) -> tuple[list[dict], float]:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_file = CACHE_DIR / f"{audio_path.stem}_segments.json"
    dur = pbs.probe_duration(audio_path)
    if cache_file.exists():
        print(f"[CACHE] Loaded existing transcript: {cache_file.name}", flush=True)
        return json.loads(cache_file.read_text(encoding="utf-8")), dur

    print(f"[TRANSCRIBE] Processing {audio_path.name} ({dur/60:.1f}m via Whisper API)...", flush=True)
    work = Path(tempfile.mkdtemp(prefix="pp_condtx_"))
    try:
        chunks = []
        off = 0.0
        idx = 0
        while off < dur - 0.5:
            idx += 1
            span = min(1200.0, dur - off)
            c_mp3 = work / f"c{idx}.mp3"
            subprocess.check_call([
                FFMPEG, "-y", "-v", "error", "-ss", f"{off:.2f}", "-t", f"{span:.2f}",
                "-i", str(audio_path), "-vn", "-ac", "1", "-ar", "16000", "-b:a", "32k", str(c_mp3),
            ])
            chunks.append((off, c_mp3))
            off += 1200.0

        segments = []
        seg_id = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, len(chunks))) as ex:
            results = list(ex.map(lambda c: (c[0], _whisper_chunk(c[1])), chunks))

        for offset, res in sorted(results, key=lambda x: x[0]):
            for seg in res.get("segments", []):
                text = seg["text"].strip()
                if not text:
                    continue
                s0 = round(offset + float(seg["start"]), 3)
                s1 = round(offset + float(seg["end"]), 3)
                segments.append({
                    "id": seg_id,
                    "start": s0,
                    "end": s1,
                    "duration": round(max(0.05, s1 - s0), 3),
                    "text": text,
                })
                seg_id += 1

        cache_file.write_text(json.dumps(segments, indent=2), encoding="utf-8")
        print(f"[TRANSCRIBE] Done {audio_path.name}: {len(segments)} segments", flush=True)
        return segments, dur
    finally:
        shutil.rmtree(work, ignore_errors=True)


# ==============================================================================
# STEP 2: PURE-NUMPY TF-IDF SEMANTIC SCORING & DEDUPLICATION
# ==============================================================================
def _tokenize_ngrams(text: str) -> list[str]:
    words = [w for w in re.findall(r"\b[a-z0-9]+\b", text.lower()) if w not in STOP_WORDS and len(w) > 1]
    bigrams = [f"{words[i]}_{words[i+1]}" for i in range(len(words) - 1)]
    return words + bigrams


def compute_tfidf_and_cosine(texts: list[str]) -> tuple[np.ndarray, np.ndarray]:
    n_docs = len(texts)
    doc_tokens = [_tokenize_ngrams(t) for t in texts]
    df = Counter()
    for toks in doc_tokens:
        for tok in set(toks):
            df[tok] += 1
    vocab = {tok: i for i, tok in enumerate(df.keys())}
    n_voc = max(1, len(vocab))

    idf = np.zeros(n_voc, dtype=np.float32)
    for tok, idx in vocab.items():
        idf[idx] = math.log((1.0 + n_docs) / (1.0 + df[tok])) + 1.0

    mat = np.zeros((n_docs, n_voc), dtype=np.float32)
    for di, toks in enumerate(doc_tokens):
        if not toks:
            continue
        tf = Counter(toks)
        for tok, cnt in tf.items():
            mat[di, vocab[tok]] = cnt * idf[vocab[tok]]

    norms = np.linalg.norm(mat, axis=1, keepdims=True)
    norms[norms == 0.0] = 1.0
    mat_norm = mat / norms
    sim = mat_norm @ mat_norm.T
    return mat_norm, sim


def is_must_keep(seg: dict, total_duration: float) -> bool:
    if seg["start"] <= 90.0 or seg["end"] >= (total_duration - 90.0):
        return True
    lower = seg["text"].lower()
    return any(re.search(pat, lower) for pat in MUST_KEEP_PATTERNS)


def score_segments(segments: list[dict], total_duration: float, target_sec: float) -> list[dict]:
    texts = [s["text"] for s in segments]
    tfidf_mat, sim_matrix = compute_tfidf_and_cosine(texts)

    for i, seg in enumerate(segments):
        lower = seg["text"].lower()
        words = re.findall(r"\b\w+\b", lower)
        word_count = max(len(words), 1)
        wps = word_count / max(seg["duration"], 0.5)

        mk = is_must_keep(seg, total_duration)
        if word_count <= 5 and not mk:
            density = 0.05
        else:
            tfidf_energy = float(tfidf_mat[i].sum()) / math.sqrt(word_count)
            entity_hits = sum(1 for term in HIGH_VALUE_TERMS if term in lower)
            number_hits = len(re.findall(r"\b\d+(?:\.\d+)?%?\b", lower))
            density = tfidf_energy + (0.65 * entity_hits) + (0.35 * number_hits) + (0.15 * min(wps, 3.5))

        seg["must_keep"] = mk
        seg["base_score"] = 999.0 if mk else round(density, 4)

    order = sorted(range(len(segments)), key=lambda idx: segments[idx]["base_score"], reverse=True)
    kept_indices = set()
    running_seconds = 0.0

    for idx in order:
        seg = segments[idx]
        if seg["must_keep"]:
            kept_indices.add(idx)
            running_seconds += seg["duration"]
            continue

        if running_seconds >= target_sec:
            continue

        if kept_indices:
            max_sim = float(np.max(sim_matrix[idx, list(kept_indices)]))
            if max_sim >= SIMILARITY_CUT_THRESHOLD:
                continue

        kept_indices.add(idx)
        running_seconds += seg["duration"]

    for i, seg in enumerate(segments):
        seg["keep"] = i in kept_indices

    return segments


# ==============================================================================
# STEP 3: PURE-NUMPY SPLICE OF KEPT AUDIO WITH 40ms COSINE CROSSFADES
# ==============================================================================
def build_condensed_audio(audio_path: Path, segments: list[dict], out_wav: Path, report_txt: Path):
    tmp_wav = out_wav.with_suffix(".full_tmp.wav")
    try:
        full_arr = pbs.normalize_to_wav(audio_path, tmp_wav, SR)
        total_samples = len(full_arr)
        kept_blocks = []
        cut_log = [f"CONDENSATION REPORT: {audio_path.name}", "=" * 72]

        cur_s = None
        cur_e = None
        cur_texts = []
        for seg in segments:
            s_idx = max(0, int((seg["start"] - 0.060) * SR))
            e_idx = min(total_samples, int((seg["end"] + 0.080) * SR))
            if seg["keep"]:
                if cur_s is None:
                    cur_s, cur_e, cur_texts = s_idx, e_idx, [seg["text"]]
                elif s_idx - cur_e <= int(0.450 * SR):
                    cur_e = max(cur_e, e_idx)
                    cur_texts.append(seg["text"])
                else:
                    kept_blocks.append((cur_s, cur_e, " ".join(cur_texts)))
                    cur_s, cur_e, cur_texts = s_idx, e_idx, [seg["text"]]
            else:
                cut_log.append(f"[CUT  {seg['start']:6.1f}s - {seg['end']:6.1f}s] {seg['text']}")

        if cur_s is not None:
            kept_blocks.append((cur_s, cur_e, " ".join(cur_texts)))

        cf_samples_max = int((CROSSFADE_MS / 1000.0) * SR)
        out_chunks = []
        for s_idx, e_idx, txt in kept_blocks:
            clip = full_arr[s_idx:e_idx].copy()
            if not len(clip):
                continue
            if not out_chunks:
                out_chunks.append(clip)
            else:
                prev = out_chunks[-1]
                cf = min(cf_samples_max, len(prev) // 4, len(clip) // 4)
                if cf >= 16:
                    t = np.linspace(0.0, 1.0, cf, dtype=np.float32)
                    fade_out = 0.5 * (1.0 + np.cos(np.pi * t))
                    fade_in = 1.0 - fade_out
                    prev[-cf:] = prev[-cf:] * fade_out[:, None] + clip[:cf] * fade_in[:, None]
                    out_chunks.append(clip[cf:])
                else:
                    out_chunks.append(clip)
            cut_log.append(f"[KEEP {s_idx/SR:6.1f}s - {e_idx/SR:6.1f}s] {txt[:110]}...")

        combined = np.vstack(out_chunks) if out_chunks else full_arr
        pbs.write_wav_f32(out_wav, combined, SR)
        report_txt.parent.mkdir(parents=True, exist_ok=True)
        report_txt.write_text("\n".join(cut_log) + "\n", encoding="utf-8")
        print(
            f"[CONDENSED] {audio_path.name}: {total_samples/(SR*60):.1f}m -> {len(combined)/(SR*60):.1f}m "
            f"({len(kept_blocks)} kept blocks, cut log -> {report_txt.name})",
            flush=True,
        )
    finally:
        tmp_wav.unlink(missing_ok=True)


# ==============================================================================
# MAIN EXECUTION
# ==============================================================================
def main():
    parser = argparse.ArgumentParser(description="Condense two-part NotebookLM audio & stitch 1080p broadcast master + MP3.")
    parser.add_argument("--ep", default="EP01_Prologue_Valhalla_of_American_Gods", help="Episode ID")
    parser.add_argument("--season", type=int, default=1, choices=[1, 2])
    parser.add_argument("--title", default=None)
    parser.add_argument("--subtitle", default=None)
    parser.add_argument("--part1", type=Path, default=None)
    parser.add_argument("--part2", type=Path, default=None)
    parser.add_argument("--target-min", type=float, default=24.0, help="Target minutes per half (default: 24.0)")
    parser.add_argument("--commercial", type=Path, default=MIDPOINT_COMMERCIAL)
    parser.add_argument("--commercial-audio", type=Path, default=None)
    parser.add_argument("--upload", action="store_true", help="Upload final 1080p MP4 & MP3 to Supabase Storage")
    args = parser.parse_args()

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)

    if args.ep in DEFAULT_EPISODES:
        ep = dict(DEFAULT_EPISODES[args.ep])
    else:
        s_num = args.season
        ep = {
            "id": args.ep,
            "code": f"S{s_num} · {args.ep[:4].upper()}",
            "season": s_num,
            "kicker": f"THE FOUR-COLOR VAULT  ·  SEASON {s_num}",
            "top_right": args.ep.upper().replace("_", " "),
            "title": args.title or args.ep.replace("_", " "),
            "subtitle": args.subtitle or f"Season {s_num} Broadcast Master",
            "book_credit": (
                "Book One: Panel Profits — The Architecture of Sequential Art Equities"
                if s_num == 1
                else "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization"
            ),
            "video_obj": f"{args.ep.lower()}.mp4",
            "audio_obj": f"{args.ep.lower()}.mp3",
        }

    if args.title:
        ep["title"] = args.title
    if args.subtitle:
        ep["subtitle"] = args.subtitle
    if args.part1:
        ep["part1"] = args.part1
    if args.part2:
        ep["part2"] = args.part2

    p1_src, p2_src = ep.get("part1"), ep.get("part2")
    if not p1_src or not p2_src or not p1_src.exists() or not p2_src.exists():
        raise FileNotFoundError(f"Missing part1/part2 audio: part1={p1_src}, part2={p2_src}")

    ep_id = ep["id"]
    target_sec = args.target_min * 60.0
    print(f"\n==================== PROCESSING {ep_id} (target {args.target_min:.1f}m/half) ====================", flush=True)

    # Transcribe both halves in parallel
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
        f1 = ex.submit(transcribe_audio, p1_src)
        f2 = ex.submit(transcribe_audio, p2_src)
        segs1, dur1 = f1.result()
        segs2, dur2 = f2.result()

    condensed = {}
    for label, src, segs, dur in [("part1", p1_src, segs1, dur1), ("part2", p2_src, segs2, dur2)]:
        out_wav = CACHE_DIR / f"{ep_id}_{label}_condensed.wav"
        report_txt = OUTPUT_DIR / f"{ep_id}_{label}_cut_log.txt"
        if out_wav.exists() and report_txt.exists():
            print(f"[CACHE] Reusing condensed audio: {out_wav.name}", flush=True)
        else:
            scored = score_segments(segs, dur, target_sec)
            build_condensed_audio(src, scored, out_wav, report_txt)
        condensed[label] = out_wav

    final_mp4 = OUTPUT_DIR / f"{ep_id}_FINAL_1080p.mp4"
    final_mp3 = OUTPUT_DIR / f"{ep_id}_FINAL_AUDIO.mp3"

    res = pbs.assemble_two_part_episode(
        show=ep,
        part1_audio=condensed["part1"],
        part2_audio=condensed["part2"],
        out_mp4=final_mp4,
        out_mp3=final_mp3,
        commercial_mp4=args.commercial,
        commercial_audio=args.commercial_audio,
        skip_upload=not args.upload,
    )
    print("\nALL DONE!\n" + json.dumps(res, indent=2), flush=True)


if __name__ == "__main__":
    main()
