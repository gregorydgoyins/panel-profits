#!/usr/bin/env python3
"""
PANEL PROFITS & THE FOUR-COLOR VAULT — BROADCAST VISUAL ENGINE V3
Classy, subtle, sobering Four-Color Print Broadcast Architecture (1920x1080 @ 24fps):
  - 100% UNCUT natural episode audio (zero sentence-chopping!), mastered with
    official Season 1 Theme Intro (8s) + Final-Chord Outro (10s).
  - Subtle, museum-grade Four-Color Vault palette (ZERO Ben-Day dots):
      * Deep Press Ink   (#070C17 / #0B1324)
      * Process Cerulean (#38BDF8) — Marcus Vance rim-light + Top Slide Bullet Highlight
      * Archival Crimson (#E1495B) — Dr. Elena Rostovo rim-light + Editorial Accents
      * Warm Process Gold (#F4C44E) — Spoken Subtitle Highlight + Live Voice Meters
  - Larger Host Portraits (128px) + Tighter Illustrative Exhibit Panel (700px) so the
    hosts anchor the lower studio stage.
  - Website Hover Rim-Light Glow (matching globals.css .equity-card:hover):
      * Active speaker's outer card + 128px portrait glow with signature rim-light.
      * Silent speaker's card + portrait softly dim.
      * Rapid back-and-forth exchanges light up BOTH cards + portraits simultaneously!
  - Season 1 Moving Multi-Bar Sound Meters:
      * 22 crisp vertical voice-reactive LED equalizer bars per host driven by real
        multi-band vocal FFT/RMS envelopes on every syllable.
  - Per-Host Fixed-Position Subtitles Underneath Each Talking Head:
      * Marcus's words illuminate pixel-locked underneath Marcus's portrait (left card).
      * Elena's words illuminate pixel-locked underneath Elena's portrait (right card).
      * Warm Gold on-beat word highlight (clearly distinct from Cerulean slide bullets),
        generous spacing, zero jitter, hard-enforced "Goyins" spelling.
"""
import argparse
import base64
import concurrent.futures
import html as html_mod
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
import uuid
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
ROOT = Path("/Users/macuser/Documents/anti gravity panel profits")
APP_ROOT = ROOT / "panel-profits"
CANON = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY")
BRAND_DIR = APP_ROOT / "public" / "brand"
COVERS_DIR = APP_ROOT / "public" / "covers"
MEDIA_CACHE = APP_ROOT / "scripts" / "media_cache"
MEDIA_CACHE.mkdir(parents=True, exist_ok=True)

THEME_S1_WAV = CANON / "THEME_MUSIC" / "SEASON_1_THEME_MUSIC.wav"
THEME_S2_WAV = CANON / "THEME_MUSIC" / "SEASON_2_THEME_MUSIC.wav"
BOOK1_COVER = APP_ROOT / "public" / "audio" / "podcasts" / "art" / "master_podcast_hero.png"
BOOK2_COVER = CANON / "CBSE_OFFICIAL_MARKETING_ASSETS" / "panel-profits-book-two-cover-centered.jpg"

# V3 Geometry (1920x1080)
W, H = 1920, 1080
TOP_H = 696          # Top presentation stage (slightly tighter exhibit so hosts shine below)
BAR_H = H - TOP_H    # 384px lower host stage (large 128px portraits + rim-light + meters + per-host subtitles)

# Subtle Classy Four-Color Vault Palette
INK_DEEP = (7, 12, 23)
CERULEAN = (56, 189, 248)
CRIMSON = (225, 73, 91)
GOLD = (244, 196, 78)
AMBER = (242, 148, 60)

ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
OPENAI_KEY = ENV["OPENAI_API_KEY"]

SPELLING_FIXES = [
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)'s\b", re.I), "Goyins'"),
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)s'\b", re.I), "Goyins'"),
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)\b", re.I), "Goyins"),
    (re.compile(r"\bGregory\s+D\.?\s+Goyins\b", re.I), "Gregory D. Goyins"),
    (re.compile(r"\bGregory\s+de\s+Goyins\b", re.I), "Gregory D. Goyins"),
    (re.compile(r"\bWhitefield\b"), "Whitfield"),
    (re.compile(r"\bRostova\b"), "Rostovo"),
    (re.compile(r"\bCrazy\s+Cat\b", re.I), "Krazy Kat"),
]


def fix_canon_spelling(text: str) -> str:
    if not text:
        return text
    out = text
    for pat, repl in SPELLING_FIXES:
        out = pat.sub(repl, out)
    return out


def _img_data_uri(path: Path) -> str:
    ext = "png" if path.suffix.lower() == ".png" else "jpeg"
    return f"data:image/{ext};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def probe_duration(media_path: Path) -> float:
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(media_path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", r.stderr)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0.0


def read_wav_f32(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32).reshape(-1, 2)


def write_wav_f32(path: Path, arr: np.ndarray, sr: int = 44100):
    peak = float(np.max(np.abs(arr))) if len(arr) else 1.0
    if peak > 31500.0:
        arr = arr * (31500.0 / peak)
    i16 = np.clip(arr, -32767, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(i16.tobytes())


def normalize_to_wav(src_audio: Path, dst_wav: Path, sr: int = 44100) -> np.ndarray:
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(src_audio),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar", str(sr), "-ac", "2", "-c:a", "pcm_s16le", str(dst_wav),
    ])
    return read_wav_f32(dst_wav)


def build_uncut_broadcast_mix(
    speech_arr: np.ndarray,
    theme_wav: Path,
    sr: int = 44100,
    intro_lead_sec: float = 8.0,
    outro_tail_sec: float = 10.0,
) -> tuple[np.ndarray, float]:
    """Master 100% UNCUT episode speech with Season 1 Theme Intro (8s lead + gentle duck)
    and Final-Chord Outro (10s smooth rise & clean resolve)."""
    tmp_t = Path(tempfile.mktemp(suffix="_theme.wav"))
    try:
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-i", str(theme_wav),
            "-ar", str(sr), "-ac", "2", "-c:a", "pcm_s16le", str(tmp_t),
        ])
        theme = read_wav_f32(tmp_t)
    finally:
        tmp_t.unlink(missing_ok=True)

    # Normalize theme RMS gently so it sits warmly beside -16 LUFS speech
    t_rms = float(np.sqrt(np.mean(theme ** 2))) + 1e-6
    s_rms = float(np.sqrt(np.mean(speech_arr ** 2))) + 1e-6
    theme = theme * min(1.3, (s_rms * 0.78) / t_rms)

    intro_n = int(intro_lead_sec * sr)
    duck_n = int(3.5 * sr)
    outro_n = int(outro_tail_sec * sr)
    overlap_out_n = int(2.5 * sr)

    total_n = intro_n + len(speech_arr) + outro_n
    mix = np.zeros((total_n, 2), dtype=np.float32)

    # 1. Place uncut speech starting cleanly at intro_lead_sec
    mix[intro_n:intro_n + len(speech_arr)] += speech_arr

    # 2. Intro theme: full for intro_n, smooth cosine fade out over duck_n under opening speech
    in_len = min(len(theme), intro_n + duck_n)
    intro_clip = theme[:in_len].copy()
    fade_in = min(int(0.35 * sr), in_len)
    if fade_in > 0:
        intro_clip[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)[:, None]
    if in_len > intro_n:
        d_len = in_len - intro_n
        cos_out = 0.5 * (1.0 + np.cos(np.linspace(0.0, np.pi, d_len, dtype=np.float32)))
        intro_clip[intro_n:] *= (cos_out * 0.72)[:, None]
    mix[:in_len] += intro_clip

    # 3. Outro theme: take final (outro_n + overlap_out_n) of theme so it resolves on the exact final chord!
    out_need = min(len(theme), outro_n + overlap_out_n)
    outro_clip = theme[-out_need:].copy()
    rise_n = min(overlap_out_n, out_need)
    if rise_n > 0:
        cos_in = 0.5 * (1.0 - np.cos(np.linspace(0.0, np.pi, rise_n, dtype=np.float32)))
        outro_clip[:rise_n] *= cos_in[:, None]
    out_start = total_n - out_need
    mix[out_start:total_n] += outro_clip

    return mix, intro_lead_sec


# ==============================================================================
# 1. EXACT WORD-LEVEL WHISPER TRANSCRIPTION
# ==============================================================================
def _whisper_words_chunk(mp3_path: Path) -> dict:
    boundary = f"----WB3{uuid.uuid4().hex}"
    fields = [
        ("model", "whisper-1"),
        ("response_format", "verbose_json"),
        ("language", "en"),
        ("prompt", (
            "Panel Profits, The Comic Book Stock Exchange, Gregory D. Goyins, "
            "Marcus Vance, Dr. Elena Rostovo, Whitfield University, Medallion Renaissance, "
            "Barnes-Dewey Aesthetic Index, Action Comics, Amazing Fantasy, Fantastic Four, "
            "Watchmen, Vermeer, Caravaggio, Toulouse-Lautrec, Manet, Rothko, Gentileschi, "
            "Bill Blackbeard, All-Negro Comics, Matt Baker, Jackie Ormes, CGC, CBCS."
        )),
        ("timestamp_granularities[]", "segment"),
        ("timestamp_granularities[]", "word"),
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
        except Exception:
            if attempt == 4:
                raise
            time.sleep(3 * (attempt + 1))


def transcribe_words_exact(audio_path: Path, cache_path: Path) -> dict:
    if cache_path.exists():
        return json.loads(cache_path.read_text(encoding="utf8"))

    dur = probe_duration(audio_path)
    work = Path(tempfile.mkdtemp(prefix="pp_v3tx_"))
    try:
        chunks = []
        off = 0.0
        idx = 0
        while off < dur - 0.3:
            idx += 1
            span = min(780.0, dur - off)
            c_mp3 = work / f"w{idx}.mp3"
            subprocess.check_call([
                FFMPEG, "-y", "-v", "error", "-ss", f"{off:.2f}", "-t", f"{span:.2f}",
                "-i", str(audio_path), "-vn", "-ac", "1", "-ar", "16000", "-b:a", "32k", str(c_mp3),
            ])
            chunks.append((off, c_mp3))
            off += 780.0

        print(f"[TX] Transcribing {len(chunks)} chunks ({dur/60:.1f}m) via Whisper...", flush=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, len(chunks))) as ex:
            results = list(ex.map(lambda c: (c[0], _whisper_words_chunk(c[1])), chunks))

        segs, words = [], []
        for offset, res in sorted(results, key=lambda x: x[0]):
            for s in res.get("segments", []):
                txt = fix_canon_spelling(s["text"].strip())
                if txt:
                    segs.append({
                        "start": round(offset + float(s["start"]), 3),
                        "end": round(offset + float(s["end"]), 3),
                        "text": txt,
                    })
            for w in res.get("words", []):
                wt = fix_canon_spelling(str(w["word"]).strip())
                if wt:
                    words.append({
                        "start": round(offset + float(w["start"]), 3),
                        "end": round(offset + float(w["end"]), 3),
                        "word": wt,
                    })

        out = {"duration_sec": round(dur, 3), "segments": segs, "words": words}
        cache_path.parent.mkdir(parents=True, exist_ok=True)
        cache_path.write_text(json.dumps(out, indent=1), encoding="utf8")
        print(f"[TX] Done: {len(segs)} segments, {len(words)} words.", flush=True)
        return out
    finally:
        shutil.rmtree(work, ignore_errors=True)


# ==============================================================================
# 2. FINE-GRAINED 13-MFCC VOCAL-TRACT DIARIZATION + RAPID-EXCHANGE DETECTION
# ==============================================================================
def diarize_words_and_turns(raw_speech_arr: np.ndarray, sr: int, segments: list[dict], words: list[dict]) -> tuple[list[dict], list[dict]]:
    """Classify every Whisper segment AND every spoken word as Marcus (0, male F0) or Elena (1, female F0)
    using global 13-MFCC vocal-tract clustering + fine-grained 0.35s phrase-window scoring."""
    mono = raw_speech_arr.mean(axis=1)
    step_ds = max(1, sr // 11025)
    x = mono[::step_ds].astype(np.float32)
    fs = sr // step_ds

    nfft = 1024
    win_n = 440
    hop = 220
    win = np.hanning(win_n).astype(np.float32)

    # 26-band Mel filterbank (120Hz .. 5000Hz)
    n_mels = 26
    f_lo, f_hi = 120.0, min(5000.0, fs / 2.0 - 100.0)
    m_lo = 2595.0 * np.log10(1.0 + f_lo / 700.0)
    m_hi = 2595.0 * np.log10(1.0 + f_hi / 700.0)
    m_pts = np.linspace(m_lo, m_hi, n_mels + 2)
    hz_pts = 700.0 * (10.0 ** (m_pts / 2595.0) - 1.0)
    bins = np.floor((nfft + 1) * hz_pts / fs).astype(int)
    fb = np.zeros((n_mels, nfft // 2 + 1), dtype=np.float32)
    for m in range(1, n_mels + 1):
        b0, b1, b2 = bins[m - 1], bins[m], bins[m + 1]
        if b1 > b0:
            fb[m - 1, b0:b1] = (np.arange(b0, b1) - b0) / (b1 - b0)
        if b2 > b1:
            fb[m - 1, b1:b2] = (b2 - np.arange(b1, b2)) / (b2 - b1)
    dct_mat = np.cos(
        np.pi / n_mels * (np.arange(n_mels) + 0.5)[None, :] * np.arange(1, 14)[:, None]
    ).astype(np.float32)

    min_lag, max_lag = fs // 300, fs // 68

    def extract_window_feat(t0_s: float, t1_s: float):
        i0 = max(0, int(t0_s * fs))
        i1 = min(len(x), int(t1_s * fs))
        if i1 - i0 < win_n:
            return None, 0.0
        feats, f0s = [], []
        for pos in range(i0, i1 - win_n + 1, hop):
            frame = x[pos:pos + win_n]
            rms = float(np.sqrt(np.mean(frame * frame)))
            if rms < 250.0:
                continue
            frame0 = frame - float(np.mean(frame))
            spec_w = np.abs(np.fft.rfft(frame0 * win, n=nfft)) ** 2
            mel_e = np.log(np.maximum(fb @ spec_w, 1e-8))
            feats.append(dct_mat @ mel_e)
            # Zero-padded linear autocorrelation (zero circular aliasing!)
            spec_lin = np.abs(np.fft.rfft(frame0, n=nfft)) ** 2
            ac = np.fft.irfft(spec_lin, n=nfft)[:max_lag + 1]
            if ac[0] > 1e-6:
                ac = ac / ac[0]
                sub = ac[min_lag:max_lag + 1]
                li = int(np.argmax(sub))
                if float(sub[li]) > 0.34:
                    f0s.append(fs / (min_lag + li))
        if not feats:
            return None, 0.0
        return np.mean(feats, axis=0), (float(np.median(f0s)) if f0s else 0.0)

    # Break audio into ~1.4s phrase units (splitting on pauses > 0.25s or punctuation) so interruptions don't smear!
    phrases = []
    cur_p = []
    for wi, w in enumerate(words):
        if cur_p:
            gap = float(w["start"]) - float(cur_p[-1]["end"])
            span = float(w["end"]) - float(cur_p[0]["start"])
            prev_end_punct = bool(re.search(r"[.?!—]$", cur_p[-1]["word"]))
            if gap > 0.24 or (prev_end_punct and span > 0.9) or span > 2.6:
                phrases.append(cur_p)
                cur_p = []
        cur_p.append(dict(w, _idx=wi))
    if cur_p:
        phrases.append(cur_p)

    # Extract MFCC + F0 for every phrase
    p_vecs, p_f0s, valid_pi = [], [], []
    for pi, ph in enumerate(phrases):
        v, f0 = extract_window_feat(float(ph[0]["start"]), float(ph[-1]["end"]))
        if v is not None:
            p_vecs.append(v)
            p_f0s.append(f0)
            valid_pi.append(pi)

    X = np.array(p_vecs, dtype=np.float32)
    f0_arr = np.array(p_f0s, dtype=np.float32)
    # Append weighted log-F0 feature alongside 13 MFCCs for rock-solid Male vs Female separation
    voiced = f0_arr > 60.0
    med_f0_global = float(np.median(f0_arr[voiced])) if np.any(voiced) else 135.0
    f0_filled = np.where(voiced, np.log(np.maximum(f0_arr, 60.0)), np.log(med_f0_global))
    f0_z = (f0_filled - float(np.mean(f0_filled))) / (float(np.std(f0_filled)) + 1e-6)
    mu = X.mean(axis=0)
    sd = X.std(axis=0) + 1e-6
    Xn = np.hstack([(X - mu) / sd, (f0_z * 2.4)[:, None]]).astype(np.float32)

    male_mask = (f0_arr > 70.0) & (f0_arr < 126.0)
    fem_mask = f0_arr > 158.0
    c0 = Xn[male_mask].mean(axis=0) if np.any(male_mask) else Xn[0]
    c1 = Xn[fem_mask].mean(axis=0) if np.any(fem_mask) else Xn[-1]

    for _ in range(24):
        d0 = np.sum((Xn - c0) ** 2, axis=1)
        d1 = np.sum((Xn - c1) ** 2, axis=1)
        lbl = (d1 < d0).astype(int)
        if np.any(lbl == 0):
            c0 = Xn[lbl == 0].mean(axis=0)
        if np.any(lbl == 1):
            c1 = Xn[lbl == 1].mean(axis=0)

    # Guarantee Cluster 0 = Marcus (lower F0) and Cluster 1 = Elena (higher F0)
    f0_c0 = f0_arr[(lbl == 0) & (f0_arr > 0)]
    f0_c1 = f0_arr[(lbl == 1) & (f0_arr > 0)]
    m0 = float(np.median(f0_c0)) if len(f0_c0) else 105.0
    m1 = float(np.median(f0_c1)) if len(f0_c1) else 185.0
    if m0 > m1:
        lbl = 1 - lbl
        m0, m1 = m1, m0
        c0, c1 = c1, c0

    print(
        f"[DIARIZE] Marcus med F0={m0:.1f}Hz ({int(np.sum(lbl==0))} phrases) | "
        f"Elena med F0={m1:.1f}Hz ({int(np.sum(lbl==1))} phrases)",
        flush=True,
    )

    p_spk = [-1] * len(phrases)
    for k, pi in enumerate(valid_pi):
        p_spk[pi] = int(lbl[k])

    # Smooth isolated single-short-phrase glitches (< 0.45s sandwiched between identical speaker with tiny gap)
    last_s = 0
    for pi in range(len(phrases)):
        if p_spk[pi] == -1:
            p_spk[pi] = last_s
        else:
            last_s = p_spk[pi]
    for pi in range(1, len(phrases) - 1):
        ph = phrases[pi]
        dur_p = float(ph[-1]["end"]) - float(ph[0]["start"])
        if dur_p < 0.42 and p_spk[pi - 1] == p_spk[pi + 1] and p_spk[pi] != p_spk[pi - 1]:
            g1 = float(ph[0]["start"]) - float(phrases[pi - 1][-1]["end"])
            g2 = float(phrases[pi + 1][0]["start"]) - float(ph[-1]["end"])
            if g1 < 0.15 and g2 < 0.15:
                p_spk[pi] = p_spk[pi - 1]

    # Stamp speaker onto every word & build clean merged speaker turns
    labeled_words = [dict(w, spk=0) for w in words]
    turns = []
    for pi, ph in enumerate(phrases):
        spk = p_spk[pi]
        for w in ph:
            labeled_words[w["_idx"]]["spk"] = spk
        t0 = float(ph[0]["start"])
        t1 = float(ph[-1]["end"])
        if turns and turns[-1]["spk"] == spk and (t0 - turns[-1]["end"]) < 0.85:
            turns[-1]["end"] = t1
            turns[-1]["text"] += " " + " ".join(x["word"] for x in ph)
        else:
            turns.append({
                "start": t0,
                "end": t1,
                "spk": spk,
                "text": " ".join(x["word"] for x in ph),
            })

    print(f"[DIARIZE] Built {len(turns)} clean speaker turns across {len(labeled_words)} words.", flush=True)
    return turns, labeled_words


# ==============================================================================
# 3. INTELLIGENT VISUAL DECK CURATOR (GPT-4o — ZERO RANDOM STOCK PHOTOS)
# ==============================================================================
def fetch_verified_wiki_image(article_titles: list[str]) -> tuple[Path | None, str]:
    headers = {"User-Agent": "PanelProfitsBroadcast/3.0 (research@comicbookstockexchange.com)"}
    for title in article_titles[:4]:
        clean = str(title).strip()
        if not clean:
            continue
        slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", clean)[:60]
        cached = MEDIA_CACHE / f"v3_wp_{slug}.jpg"
        if cached.exists() and cached.stat().st_size > 8000:
            return cached, clean
        # 1) Direct Wikipedia pageimages lookup, 2) Wikipedia search top hit fallback
        cand_titles = [clean]
        try:
            s_url = (
                "https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=2"
                f"&srsearch={urllib.parse.quote(clean)}"
            )
            with urllib.request.urlopen(urllib.request.Request(s_url, headers=headers), timeout=12) as sr:
                sdata = json.loads(sr.read().decode("utf8"))
            for hit in (sdata.get("query") or {}).get("search") or []:
                ht = hit.get("title", "")
                if ht and ht not in cand_titles:
                    cand_titles.append(ht)
        except Exception:
            pass

        for ct in cand_titles[:2]:
            try:
                url = (
                    "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json"
                    f"&piprop=original|thumbnail&pithumbsize=1200&redirects=1&titles={urllib.parse.quote(ct)}"
                )
                with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=15) as r:
                    data = json.loads(r.read().decode("utf8"))
                pages = (data.get("query") or {}).get("pages") or {}
                for pg in pages.values():
                    src = (pg.get("thumbnail") or {}).get("source") or (pg.get("original") or {}).get("source")
                    if not src or src.lower().endswith((".svg", ".tif", ".tiff", ".webp", ".gif")):
                        continue
                    with urllib.request.urlopen(urllib.request.Request(src, headers=headers), timeout=20) as ir:
                        raw = ir.read()
                    if len(raw) < 10000:
                        continue
                    tmp = cached.with_suffix(".tmp")
                    tmp.write_bytes(raw)
                    im_raw = Image.open(tmp)
                    if im_raw.mode in ("RGBA", "LA") or (im_raw.mode == "P" and "transparency" in im_raw.info):
                        rgba = im_raw.convert("RGBA")
                        bg = Image.new("RGBA", rgba.size, (246, 243, 236, 255))
                        im = Image.alpha_composite(bg, rgba).convert("RGB")
                    else:
                        im = im_raw.convert("RGB")
                    if min(im.size) < 260:
                        tmp.unlink(missing_ok=True)
                        continue
                    im.save(cached, "JPEG", quality=92)
                    tmp.unlink(missing_ok=True)
                    return cached, pg.get("title", ct)
            except Exception:
                continue
    return None, ""


def list_available_covers() -> list[str]:
    if not COVERS_DIR.exists():
        return []
    return sorted(p.name for p in COVERS_DIR.iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png"))


def curate_intelligent_deck_v3(show: dict, tx: dict, cache_path: Path, force: bool = False) -> list[dict]:
    """Curate ~34-38 rich visual presentation slides (~1 fresh exhibit every ~80-90s) spanning the full uncut episode."""
    if cache_path.exists() and not force:
        return json.loads(cache_path.read_text(encoding="utf8"))

    dur = float(tx["duration_sec"])
    segs = tx.get("segments") or []
    avail_covers = list_available_covers()

    # Split full transcript into 3 thirds so GPT-4o sees EVERY timestamp in rich detail and curates ~12 slides per third (~36 total!)
    t1 = dur / 3.0
    t2 = 2.0 * dur / 3.0
    thirds = [
        ("PART 1 OF 3", 12.0, t1, [s for s in segs if s["start"] < t1 + 5.0]),
        ("PART 2 OF 3", t1, t2, [s for s in segs if t1 - 5.0 <= s["start"] < t2 + 5.0]),
        ("PART 3 OF 3", t2, dur, [s for s in segs if s["start"] >= t2 - 5.0]),
    ]

    all_slides = []
    for h_label, t_lo, t_hi, h_segs in thirds:
        span_h = t_hi - t_lo
        n_slides = max(10, min(14, int(round(span_h / 88.0))))
        tx_blob = "\n".join(f"[{s['start']:.1f}s] {s['text']}" for s in h_segs)
        if len(tx_blob) > 36000:
            tx_blob = tx_blob[:36000]

        prompt = f"""You are the Executive Presentation Director for "The Four-Color Vault", a sober, museum-grade Wall Street & Art-History broadcast hosted by Marcus Vance (Market Quant) and Dr. Elena Rostovo (Art Historian & Conservationist), discussing Book One: Panel Profits — The Architecture of Sequential Art Equities by Gregory D. Goyins.

EPISODE: {show['code']} — {show['title']} ({h_label}: {t_lo:.1f}s to {t_hi:.1f}s)
DESIGN EXACTLY {n_slides} RICH, IMAGE-FORWARD PRESENTATION SLIDES covering continuously from {t_lo:.1f}s to {t_hi:.1f}s with ZERO gaps (about 75–95 seconds per slide).

STRICT VISUAL RULES (IMAGE-RICH MUSEUM BROADCAST — NOT DRY TEXT BOXES!):
1. AT LEAST 75–80% OF SLIDES MUST SHOW A REAL VISUAL EXHIBIT ("archival_photo" OR "comic_cover")!
   - NEVER open the episode with multiple text-only slides — put real iconic artwork or comic covers on screen right from Slide 1!
   - "archival_photo": Use for EVERY named painter, painting, sculptor, museum, photographer, cartoonist, or historical artifact discussed (e.g., "Rembrandt", "The Night Watch", "Johannes Vermeer", "Girl with a Pearl Earring", "Leonardo da Vinci", "Mona Lisa", "Salvator Mundi (Leonardo)", "The Taking of Christ (Caravaggio)", "Guernica (Picasso)", "Moulin Rouge: La Goulue", "Olympia (Manet)", "Flowering Plum Orchard (after Hiroshige)", "Katsushika Hokusai", "Rothko Chapel", "Mark Rothko", "Man Ray", "Judith Slaying Holofernes (Artemisia Gentileschi, Florence)", "Robert Mapplethorpe", "Frida Kahlo", "The Problem We All Live With", "The Persistence of Memory", "Winsor McCay", "Little Nemo", "Krazy Kat", "George Herriman", "Jack Kirby", "Bill Blackbeard", "Billy Ireland Cartoon Library & Museum", "British Guiana 1c magenta", "Dutch tulip mania", "Action Comics", "All-Negro Comics", "Maus", "Persepolis (comics)", "Osamu Tezuka", "New York Stock Exchange"). ALWAYS provide 2–3 exact English Wikipedia article titles in `wiki_articles` (most specific artwork first, artist second) AND also provide fallback `hero_value`/`hero_label`/`rows`.
   - "comic_cover": Use WHENEVER a comic book in our verified local cover vault is discussed! Exact available filenames: {", ".join(avail_covers)}.
   - "data_chart": Use ONLY (~10–15% of slides) when specific numbers, print runs, survival rates, multiples, or market comparisons are being analyzed (`chart_title`, 3–5 `bars` with `label`, numeric `value`, `display`, `highlight`).
   - "formula_exhibit": Use ONLY when a specific mathematical equation or firewall structure is being taught.
   - "timeline_diagram": Use SPARINGLY (at most 1 per part) ONLY for multi-decade chronological sequences.
   - AVOID "key_stat_panel" unless NO artwork, historical figure, comic cover, or chart applies!

2. EXACT 4 CHRONOLOGICAL BULLETS PER SLIDE:
   - Each bullet has: `tag` (1–2 uppercase words, max 14 chars), `text` (sharp 1-line analytical point, max 88 chars), `t_sec` (exact float timestamp from the transcript below when the hosts begin speaking that point, strictly increasing within [start_sec, end_sec)).
   - Never repeat the same `cover_file` or `wiki_articles` back-to-back! Show a diverse museum gallery of paintings, comic covers, and charts matching the exact moment in the conversation.

3. CANON SPELLING:
   - Author is ALWAYS "Gregory D. Goyins" / "Mr. Goyins" / "Goyins" (NEVER Goyens/Goins/Goines/Goyan).
   - "Krazy Kat" (NEVER Crazy Cat).
   - Panel Profits = the application; The Comic Book Stock Exchange = the virtual trading platform inside it. Zero real FIAT currency at risk. Zero mythology. Never "Gregory Score."

Return ONLY valid JSON: {{"slides": [ ... ]}}
Slide schema:
{{
  "start_sec": {t_lo:.1f},
  "end_sec": {min(t_hi, t_lo + 90.0):.1f},
  "kicker": "SECTION KICKER (ALL CAPS)",
  "headline": "Sharp Slide Headline (max 52 chars)",
  "bullets": [
    {{"tag": "PREMISE", "text": "...", "t_sec": {t_lo:.1f}}},
    {{"tag": "MECHANIC", "text": "...", "t_sec": {t_lo + 20.0:.1f}}},
    {{"tag": "EVIDENCE", "text": "...", "t_sec": {t_lo + 45.0:.1f}}},
    {{"tag": "VERDICT", "text": "...", "t_sec": {t_lo + 68.0:.1f}}}
  ],
  "visual_type": "archival_photo | comic_cover | data_chart | formula_exhibit | timeline_diagram | key_stat_panel",
  "visual_caption": "One crisp museum-grade explanatory sentence (max 145 chars).",
  "chart_title": "", "bars": [],
  "formula_label": "", "formula_main": "", "vars": [],
  "nodes": [],
  "hero_value": "", "hero_label": "", "rows": [],
  "wiki_articles": [], "cover_file": ""
}}

TRANSCRIPT ({h_label}):
{tx_blob}
"""
        body = json.dumps({
            "model": "gpt-4o",
            "temperature": 0.25,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": "You design subtle, museum-grade financial & art-history broadcast decks in strict JSON."},
                {"role": "user", "content": prompt},
            ],
        }).encode("utf8")
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=body,
            method="POST",
            headers={"Authorization": f"Bearer {OPENAI_KEY}", "Content-Type": "application/json"},
        )
        print(f"[DECK] Curating {n_slides} V3 slides for {h_label} ({t_lo:.0f}s..{t_hi:.0f}s)...", flush=True)
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw = json.loads(resp.read().decode("utf8"))
        slides = json.loads(raw["choices"][0]["message"]["content"]).get("slides") or []
        for sl in slides:
            sl["_half_lo"] = t_lo
            sl["_half_hi"] = t_hi
        all_slides.extend(slides)

    # Sanitize timelines, spelling & resolve Wikipedia archival photos / comic covers
    cleaned = []
    for i, sl in enumerate(all_slides):
        sl["kicker"] = fix_canon_spelling(str(sl.get("kicker", "FORENSIC BRIEF")).strip().upper())[:52]
        sl["headline"] = fix_canon_spelling(str(sl.get("headline", "")).strip())[:62]
        sl["visual_caption"] = fix_canon_spelling(str(sl.get("visual_caption", "")).strip())[:160]

        s0 = 12.0 if i == 0 else float(cleaned[-1]["end_sec"])
        raw_end = float(sl.get("end_sec", s0 + (dur - 12.0) / max(1, len(all_slides))))
        s1 = dur if i == len(all_slides) - 1 else max(s0 + 30.0, min(dur - 20.0, raw_end))
        sl["start_sec"] = round(s0, 2)
        sl["end_sec"] = round(s1, 2)

        raw_buls = sl.get("bullets") or []
        buls = []
        span = max(8.0, s1 - s0)
        for bi in range(min(4, max(1, len(raw_buls)))):
            b = raw_buls[bi]
            bt = float(b.get("t_sec", s0 + (span * bi / 4.0)))
            if bi == 0:
                bt = s0
            else:
                bt = max(buls[-1]["t_sec"] + 3.0, min(s1 - (4 - bi) * 2.5, bt))
            buls.append({
                "tag": fix_canon_spelling(str(b.get("tag", f"POINT {bi+1}")).strip().upper())[:14],
                "text": fix_canon_spelling(str(b.get("text", "")).strip())[:98],
                "t_sec": round(bt, 2),
            })
        sl["bullets"] = buls

        vtype = str(sl.get("visual_type", "key_stat_panel")).strip()
        if vtype == "archival_photo":
            img_p, wtitle = fetch_verified_wiki_image(sl.get("wiki_articles") or [])
            if img_p:
                sl["resolved_image"] = str(img_p)
                sl["wiki_title"] = wtitle
            else:
                sl["visual_type"] = "key_stat_panel"
        elif vtype == "comic_cover":
            cf = str(sl.get("cover_file", "")).strip()
            if cf and (COVERS_DIR / cf).exists():
                sl["resolved_image"] = str(COVERS_DIR / cf)
            else:
                sl["visual_type"] = "key_stat_panel"

        for k in ("chart_title", "formula_label", "formula_main", "hero_value", "hero_label"):
            if sl.get(k):
                sl[k] = fix_canon_spelling(str(sl[k]))

        cleaned.append(sl)

    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(json.dumps(cleaned, indent=2), encoding="utf8")
    vcounts = {}
    for c in cleaned:
        vcounts[c["visual_type"]] = vcounts.get(c["visual_type"], 0) + 1
    print(f"[DECK] Curated {len(cleaned)} V3 slides total: {vcounts}", flush=True)
    return cleaned


# ==============================================================================
# 4. V3 CLASSY FOUR-COLOR TITLE CARD + PRESENTATION SLIDES (HEADLESS CHROME)
# ==============================================================================
def _chrome_screenshot(html_str: str, w: int, h: int, out_png: Path):
    hf = out_png.with_suffix(".html")
    hf.write_text(html_str, encoding="utf8")
    try:
        subprocess.check_call([
            CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
            f"--window-size={w},{h}", f"--screenshot={out_png}", f"file://{hf}",
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        hf.unlink(missing_ok=True)


def render_v3_title_top_png(show: dict, out_png: Path):
    cov_path = BOOK1_COVER if show.get("season", 1) == 1 else BOOK2_COVER
    cov_uri = _img_data_uri(cov_path) if cov_path.exists() else ""
    html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {W}px; height: {TOP_H}px; overflow: hidden;
  background: radial-gradient(circle at 22% 28%, #101d36 0%, #091122 52%, #060a14 100%);
  color: #f4f7fc; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}}
.reg-strip {{
  height: 4px; width: 100%; display: flex;
}}
.reg-c {{ flex: 1; background: #38bdf8; }}
.reg-m {{ flex: 1; background: #e1495b; }}
.reg-y {{ flex: 1; background: #f4c44e; }}
.reg-k {{ flex: 1; background: #1e293b; }}
.hdr {{
  height: 58px; background: rgba(6, 10, 19, 0.92);
  border-bottom: 1px solid rgba(244, 196, 78, 0.28);
  display: flex; align-items: center; justify-content: space-between; padding: 0 46px;
}}
.hdr-l {{ font-size: 18px; font-weight: 700; letter-spacing: 0.16em; color: #f4c44e; }}
.hdr-l span {{ color: #8da2c2; font-weight: 500; }}
.hdr-c {{
  font-size: 14px; font-weight: 700; letter-spacing: 0.14em; color: #e2e8f0;
  background: rgba(56, 189, 248, 0.10); border: 1px solid rgba(56, 189, 248, 0.42);
  border-radius: 999px; padding: 5px 18px;
}}
.hdr-r {{ font-size: 16px; color: #94a7c4; letter-spacing: 0.08em; }}
.hero {{
  height: {TOP_H - 62}px; padding: 48px 64px; display: flex; align-items: center; justify-content: space-between; gap: 56px;
}}
.hero-left {{ flex: 1; max-width: 1180px; }}
.kicker-row {{ display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }}
.k-bar {{ width: 6px; height: 22px; background: #e1495b; border-radius: 2px; }}
.k-txt {{ font-size: 16px; font-weight: 700; letter-spacing: 0.20em; color: #f4c44e; text-transform: uppercase; }}
.title {{ font-size: 58px; font-weight: 300; line-height: 1.12; color: #ffffff; letter-spacing: -0.01em; margin-bottom: 22px; }}
.four-rule {{ display: flex; gap: 6px; margin-bottom: 24px; }}
.fr {{ height: 4px; border-radius: 2px; }}
.fr1 {{ width: 92px; background: #38bdf8; }}
.fr2 {{ width: 92px; background: #e1495b; }}
.fr3 {{ width: 92px; background: #f4c44e; }}
.fr4 {{ width: 46px; background: #334155; }}
.subtitle {{ font-size: 24px; color: #b8c7dc; line-height: 1.42; margin-bottom: 30px; max-width: 980px; }}
.credit-book {{ font-size: 20px; font-weight: 600; color: #f4c44e; margin-bottom: 8px; }}
.credit-meta {{ font-size: 18px; color: #dce5f2; margin-bottom: 6px; }}
.credit-sub {{ font-size: 15px; color: #7e93b3; letter-spacing: 0.05em; }}
.hero-right {{
  width: 410px; display: flex; align-items: center; justify-content: center;
}}
.book-frame {{
  padding: 12px; border-radius: 12px;
  background: linear-gradient(160deg, rgba(255,255,255,0.06), rgba(6,10,19,0.85));
  border: 1.5px solid rgba(244, 196, 78, 0.45);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.72), 0 0 28px rgba(56, 189, 248, 0.14);
}}
.book-frame img {{ display: block; max-height: 510px; max-width: 375px; border-radius: 6px; }}
</style></head><body>
  <div class="reg-strip"><div class="reg-c"></div><div class="reg-m"></div><div class="reg-y"></div><div class="reg-k"></div></div>
  <div class="hdr">
    <div class="hdr-l">THE FOUR-COLOR VAULT <span>· PANEL PROFITS</span></div>
    <div class="hdr-c">{html_mod.escape(show['badge'])}</div>
    <div class="hdr-r">{html_mod.escape(show['top_right'])}</div>
  </div>
  <div class="hero">
    <div class="hero-left">
      <div class="kicker-row"><div class="k-bar"></div><div class="k-txt">{html_mod.escape(show['kicker'])}</div></div>
      <div class="title">{html_mod.escape(show['title'])}</div>
      <div class="four-rule"><div class="fr fr1"></div><div class="fr fr2"></div><div class="fr fr3"></div><div class="fr fr4"></div></div>
      <div class="subtitle">{html_mod.escape(show['subtitle'])}</div>
      <div class="credit-book">{html_mod.escape(show['book_credit'])}</div>
      <div class="credit-meta">By Gregory D. Goyins  ·  Hosted by Marcus Vance &amp; Dr. Elena Rostovo</div>
      <div class="credit-sub">Panel Profits Application  ·  The Comic Book Stock Exchange  ·  Zero Real Fiat Currency at Risk</div>
    </div>
    <div class="hero-right">
      <div class="book-frame"><img src="{cov_uri}" /></div>
    </div>
  </div>
</body></html>"""
    _chrome_screenshot(html_doc, W, TOP_H, out_png)


def _build_visual_html_v3(sl: dict) -> str:
    vt = sl.get("visual_type", "key_stat_panel")
    cap = html_mod.escape(sl.get("visual_caption", ""))

    if vt == "data_chart" and sl.get("bars"):
        bars = sl["bars"][:5]
        vals = [max(0.001, float(b.get("value", 1))) for b in bars]
        use_log = (max(vals) / max(1e-6, min(vals))) > 40.0
        scaled = [math.log10(v + 1.0) if use_log else v for v in vals]
        mx = max(scaled) or 1.0
        rows_html = []
        for b, sc in zip(bars, scaled):
            pct = max(8.0, min(100.0, (sc / mx) * 100.0))
            hi = "bar-fill hi" if b.get("highlight") else "bar-fill"
            rows_html.append(f"""
            <div class="bar-row">
              <div class="bar-meta">
                <span class="bar-lbl">{html_mod.escape(str(b.get('label','')))}</span>
                <span class="bar-val">{html_mod.escape(str(b.get('display', b.get('value',''))))}</span>
              </div>
              <div class="bar-track"><div class="{hi}" style="width:{pct:.1f}%"></div></div>
            </div>""")
        scale_note = '<div class="scale-note">LOG SCALE · ARCHIVAL BENCHMARK</div>' if use_log else '<div class="scale-note">QUANTITATIVE COMPARISON · PANEL PROFITS DESK</div>'
        inner = f"""
          <div class="ex-title">{html_mod.escape(sl.get('chart_title') or sl.get('headline',''))}</div>
          <div class="bars-wrap">{''.join(rows_html)}</div>
          {scale_note}"""

    elif vt == "formula_exhibit" and sl.get("formula_main"):
        vrows = []
        for v in (sl.get("vars") or [])[:4]:
            vrows.append(f"""
            <div class="var-row">
              <span class="var-sym">{html_mod.escape(str(v.get('sym','')))}</span>
              <span class="var-desc">{html_mod.escape(str(v.get('desc','')))}</span>
            </div>""")
        inner = f"""
          <div class="ex-title">{html_mod.escape(sl.get('formula_label') or 'QUANTITATIVE SPECIFICATION')}</div>
          <div class="formula-box">{html_mod.escape(sl.get('formula_main',''))}</div>
          <div class="vars-wrap">{''.join(vrows)}</div>"""

    elif vt == "timeline_diagram" and sl.get("nodes"):
        nhtml = []
        for nd in (sl.get("nodes") or [])[:5]:
            nhtml.append(f"""
            <div class="tl-item">
              <div class="tl-dot"></div>
              <div class="tl-year">{html_mod.escape(str(nd.get('year','')))}</div>
              <div class="tl-body">
                <div class="tl-title">{html_mod.escape(str(nd.get('title','')))}</div>
                <div class="tl-det">{html_mod.escape(str(nd.get('detail','')))}</div>
              </div>
            </div>""")
        inner = f"""
          <div class="ex-title">HISTORICAL PROGRESSION</div>
          <div class="tl-wrap">{''.join(nhtml)}</div>"""

    elif vt in ("archival_photo", "comic_cover") and sl.get("resolved_image") and Path(sl["resolved_image"]).exists():
        uri = _img_data_uri(Path(sl["resolved_image"]))
        badge = html_mod.escape(sl.get("wiki_title") or ("VERIFIED ARCHIVAL COVER" if vt == "comic_cover" else "ARCHIVAL EXHIBIT"))
        inner = f"""
          <div class="ex-title">{badge}</div>
          <div class="photo-frame"><img src="{uri}" /></div>"""

    else:
        hv = html_mod.escape(str(sl.get("hero_value") or sl.get("kicker") or "PANEL PROFITS"))
        hl = html_mod.escape(str(sl.get("hero_label") or sl.get("headline") or ""))
        rhtml = []
        for rw in (sl.get("rows") or [])[:4]:
            rhtml.append(f"""
            <div class="stat-row">
              <span class="stat-k">{html_mod.escape(str(rw.get('k','')))}</span>
              <span class="stat-v">{html_mod.escape(str(rw.get('v','')))}</span>
            </div>""")
        inner = f"""
          <div class="ex-title">INSTITUTIONAL DOSSIER</div>
          <div class="hero-box">
            <div class="hero-val">{hv}</div>
            <div class="hero-lbl">{hl}</div>
          </div>
          <div class="stats-wrap">{''.join(rhtml)}</div>"""

    return f"""
      <div class="exhibit-card">
        <div class="exhibit-main">{inner}</div>
        <div class="exhibit-cap">{cap}</div>
      </div>"""


def render_v3_slide_states_chrome(show: dict, sl: dict, out_dir: Path, slide_idx: int) -> list[Path]:
    """Render all 4 vertical-illumination states for one V3 slide:
    - Subtle four-color archival palette (no Ben-Day dots)
    - Active bullet illuminated in PROCESS CERULEAN (#38BDF8) — distinct from Warm Gold subtitles!
    - Tighter right-hand exhibit (690px) for sober editorial balance."""
    buls = sl.get("bullets") or []
    vis_html = _build_visual_html_v3(sl)
    out_paths = []

    for active_bi in range(len(buls)):
        pf = out_dir / f"slide_{slide_idx:02d}_bp{active_bi}.png"
        if pf.exists() and pf.stat().st_size > 10000:
            out_paths.append(pf)
            continue
        b_rows = []
        for bi, b in enumerate(buls):
            state_cls = "bp-row active" if bi == active_bi else ("bp-row done" if bi < active_bi else "bp-row")
            b_rows.append(f"""
            <div class="{state_cls}">
              <div class="bp-bar"></div>
              <div class="bp-num">{bi+1:02d}</div>
              <div class="bp-content">
                <div class="bp-tag">{html_mod.escape(b['tag'])}</div>
                <div class="bp-txt">{html_mod.escape(b['text'])}</div>
              </div>
            </div>""")

        html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {W}px; height: {TOP_H}px; overflow: hidden;
  background: radial-gradient(circle at 18% 20%, #0f1b33 0%, #091121 58%, #060a14 100%);
  color: #f4f7fc; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}}
.reg-strip {{ height: 4px; width: 100%; display: flex; }}
.reg-c {{ flex: 1; background: #38bdf8; }}
.reg-m {{ flex: 1; background: #e1495b; }}
.reg-y {{ flex: 1; background: #f4c44e; }}
.reg-k {{ flex: 1; background: #1e293b; }}
.hdr {{
  height: 54px; background: rgba(6, 10, 19, 0.94);
  border-bottom: 1px solid rgba(244, 196, 78, 0.24);
  display: flex; align-items: center; justify-content: space-between; padding: 0 46px;
}}
.hdr-l {{ font-size: 17px; font-weight: 700; letter-spacing: 0.15em; color: #f4c44e; }}
.hdr-l span {{ color: #7e93b3; font-weight: 500; }}
.hdr-c {{
  font-size: 13px; font-weight: 700; letter-spacing: 0.14em; color: #e2e8f0;
  background: rgba(225, 73, 91, 0.12); border: 1px solid rgba(225, 73, 91, 0.45);
  border-radius: 999px; padding: 4px 16px;
}}
.hdr-r {{ font-size: 15px; color: #8ea2c0; letter-spacing: 0.06em; }}
.stage {{
  display: flex; gap: 36px; padding: 22px 46px 18px 46px; height: {TOP_H - 58}px;
}}
.left-col {{
  flex: 1; display: flex; flex-direction: column; justify-content: space-between;
}}
.kicker-row {{ display: flex; align-items: center; gap: 12px; margin-bottom: 7px; }}
.kicker-bar {{ width: 6px; height: 20px; background: #e1495b; border-radius: 2px; }}
.kicker {{ font-size: 15px; font-weight: 700; letter-spacing: 0.18em; color: #e87b88; }}
.headline {{ font-size: 36px; font-weight: 600; color: #ffffff; line-height: 1.14; margin-bottom: 14px; }}
.bp-list {{ display: flex; flex-direction: column; gap: 11px; flex: 1; justify-content: center; }}
.bp-row {{
  position: relative; display: flex; align-items: center; gap: 16px;
  padding: 13px 20px 13px 16px; border-radius: 10px;
  background: rgba(12, 22, 42, 0.46); border: 1px solid rgba(100, 124, 160, 0.16);
}}
.bp-row.done {{
  background: rgba(12, 22, 42, 0.62); border-color: rgba(56, 189, 248, 0.18);
}}
/* DISTINCT CERULEAN BEHIND-THE-TEXT BULLET ILLUMINATION (contrast vs Warm Gold subtitles!) */
.bp-row.active {{
  background: linear-gradient(90deg, rgba(56, 189, 248, 0.24) 0%, rgba(56, 189, 248, 0.10) 64%, rgba(56, 189, 248, 0.02) 100%);
  border: 1.5px solid rgba(56, 189, 248, 0.82);
  box-shadow: 0 0 24px rgba(56, 189, 248, 0.22), inset 0 0 20px rgba(56, 189, 248, 0.09);
}}
.bp-bar {{ width: 5px; align-self: stretch; border-radius: 3px; background: rgba(100, 122, 156, 0.24); }}
.bp-row.done .bp-bar {{ background: rgba(56, 189, 248, 0.42); }}
.bp-row.active .bp-bar {{ background: #38bdf8; box-shadow: 0 0 14px rgba(56, 189, 248, 0.95); }}
.bp-num {{ font-size: 20px; font-weight: 700; color: #4e6282; min-width: 30px; font-variant-numeric: tabular-nums; }}
.bp-row.done .bp-num {{ color: #689ab8; }}
.bp-row.active .bp-num {{ color: #7dd3fc; }}
.bp-tag {{ font-size: 12px; font-weight: 700; letter-spacing: 0.16em; color: #5f7596; margin-bottom: 3px; }}
.bp-row.done .bp-tag {{ color: #7aa3be; }}
.bp-row.active .bp-tag {{ color: #38bdf8; }}
.bp-txt {{ font-size: 22px; font-weight: 400; color: #7085a6; line-height: 1.24; }}
.bp-row.done .bp-txt {{ color: #a7b8d0; }}
.bp-row.active .bp-txt {{ color: #ffffff; font-weight: 500; }}
.foot-credit {{
  font-size: 14px; color: #768bad; padding-top: 8px;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
  display: flex; justify-content: space-between;
}}
.foot-credit b {{ color: #f4c44e; font-weight: 600; }}

/* Slightly tighter illustrative exhibit column (690px) */
.right-col {{ width: 690px; display: flex; }}
.exhibit-card {{
  width: 100%; height: 100%; border-radius: 12px;
  background: linear-gradient(180deg, #0d1930 0%, #070d1b 100%);
  border: 1.5px solid rgba(244, 196, 78, 0.36); padding: 20px 24px 16px 24px;
  display: flex; flex-direction: column; justify-content: space-between;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.50);
}}
.exhibit-main {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; }}
.ex-title {{
  font-size: 15px; font-weight: 700; letter-spacing: 0.14em; color: #f4c44e;
  text-transform: uppercase; border-bottom: 1px solid rgba(244, 196, 78, 0.25); padding-bottom: 9px;
}}
.exhibit-cap {{
  margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(140, 165, 200, 0.18);
  font-size: 16px; color: #cbd7ea; line-height: 1.34;
}}
.bars-wrap {{ display: flex; flex-direction: column; gap: 16px; margin: auto 0; }}
.bar-meta {{ display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 18px; }}
.bar-lbl {{ color: #dce6f5; font-weight: 500; }}
.bar-val {{ color: #f4c44e; font-weight: 700; font-variant-numeric: tabular-nums; }}
.bar-track {{ height: 18px; background: rgba(255, 255, 255, 0.07); border-radius: 5px; overflow: hidden; }}
.bar-fill {{ height: 100%; background: linear-gradient(90deg, #0284c7, #38bdf8); border-radius: 5px; }}
.bar-fill.hi {{ background: linear-gradient(90deg, #d97706, #f4c44e); box-shadow: 0 0 14px rgba(244, 196, 78, 0.5); }}
.scale-note {{ font-size: 12px; letter-spacing: 0.14em; color: #7e93b3; margin-top: 6px; }}

.formula-box {{
  margin: 18px 0; padding: 22px 18px; text-align: center; border-radius: 8px;
  background: rgba(5, 10, 22, 0.85); border: 1px solid rgba(56, 189, 248, 0.45);
  font-family: "Georgia", "Times New Roman", serif; font-size: 32px; color: #ffffff;
}}
.vars-wrap {{ display: flex; flex-direction: column; gap: 10px; margin-bottom: auto; }}
.var-row {{ display: flex; gap: 12px; align-items: baseline; background: rgba(255,255,255,0.035); padding: 9px 13px; border-radius: 6px; }}
.var-sym {{ font-family: "Georgia", serif; font-size: 20px; font-weight: 700; color: #38bdf8; min-width: 78px; }}
.var-desc {{ font-size: 17px; color: #d5e0f0; line-height: 1.26; }}

.tl-wrap {{ display: flex; flex-direction: column; gap: 14px; margin: auto 0; border-left: 2.5px solid rgba(225, 73, 91, 0.48); padding-left: 20px; margin-left: 10px; }}
.tl-item {{ position: relative; display: flex; gap: 14px; align-items: baseline; }}
.tl-dot {{ position: absolute; left: -28px; top: 6px; width: 12px; height: 12px; border-radius: 50%; background: #e1495b; box-shadow: 0 0 8px rgba(225, 73, 91, 0.85); }}
.tl-year {{ font-size: 19px; font-weight: 700; color: #f4c44e; min-width: 68px; }}
.tl-title {{ font-size: 19px; font-weight: 600; color: #ffffff; }}
.tl-det {{ font-size: 15px; color: #adc0dc; margin-top: 2px; }}

.photo-frame {{
  flex: 1; margin: 12px 0 2px 0; border-radius: 8px; overflow: hidden;
  background: #050912; border: 1px solid rgba(148, 163, 184, 0.22);
  display: flex; align-items: center; justify-content: center; padding: 8px; min-height: 0;
}}
.photo-frame img {{ max-width: 100%; max-height: 410px; object-fit: contain; border-radius: 4px; }}

.hero-box {{
  margin: 14px 0; padding: 22px 18px; text-align: center; border-radius: 10px;
  background: radial-gradient(circle at center, rgba(244, 196, 78, 0.16) 0%, rgba(6, 11, 23, 0.90) 78%);
  border: 1px solid rgba(244, 196, 78, 0.45);
}}
.hero-val {{ font-size: 48px; font-weight: 700; color: #f4c44e; letter-spacing: -0.01em; }}
.hero-lbl {{ font-size: 19px; color: #ffffff; margin-top: 6px; font-weight: 500; }}
.stats-wrap {{ display: flex; flex-direction: column; gap: 9px; margin-bottom: auto; }}
.stat-row {{
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 14px; border-radius: 7px; background: rgba(255, 255, 255, 0.04);
  border-left: 3.5px solid #e1495b;
}}
.stat-k {{ font-size: 16px; color: #aebed6; }}
.stat-v {{ font-size: 18px; font-weight: 700; color: #ffffff; }}
</style></head><body>
  <div class="reg-strip"><div class="reg-c"></div><div class="reg-m"></div><div class="reg-y"></div><div class="reg-k"></div></div>
  <div class="hdr">
    <div class="hdr-l">THE FOUR-COLOR VAULT <span>· PANEL PROFITS</span></div>
    <div class="hdr-c">{html_mod.escape(show['badge'])}</div>
    <div class="hdr-r">{html_mod.escape(show['top_right'])}</div>
  </div>
  <div class="stage">
    <div class="left-col">
      <div>
        <div class="kicker-row"><div class="kicker-bar"></div><div class="kicker">{html_mod.escape(sl['kicker'])}</div></div>
        <div class="headline">{html_mod.escape(sl['headline'])}</div>
      </div>
      <div class="bp-list">{''.join(b_rows)}</div>
      <div class="foot-credit"><span><b>{html_mod.escape(show['book_credit'])}</b>  ·  By Gregory D. Goyins</span><span>ComicBookStockExchange.com</span></div>
    </div>
    <div class="right-col">{vis_html}</div>
  </div>
</body></html>"""
        pf = out_dir / f"slide_{slide_idx:02d}_bp{active_bi}.png"
        _chrome_screenshot(html_doc, W, TOP_H, pf)
        out_paths.append(pf)

    return out_paths


def render_v3_prezi_window_slide_chrome(show: dict, sl: dict, out_dir: Path, slide_idx: int) -> Path:
    """Render a V3 top slide with a clean OPEN dark framed left viewport (x=48, y=82, 1098x594)
    for dropping a Prezi presentation on top, while the right-hand museum exhibit runs automatically."""
    pf = out_dir / f"prezi_slide_{slide_idx:02d}.png"
    if pf.exists() and pf.stat().st_size > 10000:
        return pf
    vis_html = _build_visual_html_v3(sl)
    html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {W}px; height: {TOP_H}px; overflow: hidden;
  background: radial-gradient(circle at 18% 20%, #0f1b33 0%, #091121 58%, #060a14 100%);
  color: #f4f7fc; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}}
.reg-strip {{ height: 4px; width: 100%; display: flex; }}
.reg-c {{ flex: 1; background: #38bdf8; }}
.reg-m {{ flex: 1; background: #e1495b; }}
.reg-y {{ flex: 1; background: #f4c44e; }}
.reg-k {{ flex: 1; background: #1e293b; }}
.hdr {{
  height: 54px; background: rgba(6, 10, 19, 0.94);
  border-bottom: 1px solid rgba(244, 196, 78, 0.24);
  display: flex; align-items: center; justify-content: space-between; padding: 0 46px;
}}
.hdr-l {{ font-size: 17px; font-weight: 700; letter-spacing: 0.15em; color: #f4c44e; }}
.hdr-l span {{ color: #7e93b3; font-weight: 500; }}
.hdr-c {{
  font-size: 13px; font-weight: 700; letter-spacing: 0.14em; color: #e2e8f0;
  background: rgba(225, 73, 91, 0.12); border: 1px solid rgba(225, 73, 91, 0.45);
  border-radius: 999px; padding: 4px 16px;
}}
.hdr-r {{ font-size: 15px; color: #8ea2c0; letter-spacing: 0.06em; }}
.stage {{
  display: flex; gap: 36px; padding: 22px 46px 18px 46px; height: {TOP_H - 58}px;
}}
/* Clean open dark framed Prezi viewport (outer x=46..1148, y=80..678; inner 1098x594) */
.prezi-window {{
  flex: 1; height: 100%; border-radius: 12px; position: relative;
  background: #04070f;
  border: 2px solid rgba(244, 196, 78, 0.34);
  box-shadow: inset 0 0 36px rgba(0, 0, 0, 0.85), 0 12px 32px rgba(0, 0, 0, 0.55);
}}
.corner {{ position: absolute; width: 18px; height: 18px; pointer-events: none; }}
.c-tl {{ top: -2px; left: -2px; border-top: 3px solid #38bdf8; border-left: 3px solid #38bdf8; border-top-left-radius: 12px; }}
.c-tr {{ top: -2px; right: -2px; border-top: 3px solid #e1495b; border-right: 3px solid #e1495b; border-top-right-radius: 12px; }}
.c-bl {{ bottom: -2px; left: -2px; border-bottom: 3px solid #f4c44e; border-left: 3px solid #f4c44e; border-bottom-left-radius: 12px; }}
.c-br {{ bottom: -2px; right: -2px; border-bottom: 3px solid #38bdf8; border-right: 3px solid #38bdf8; border-bottom-right-radius: 12px; }}

.right-col {{ width: 690px; display: flex; }}
.exhibit-card {{
  width: 100%; height: 100%; border-radius: 12px;
  background: linear-gradient(180deg, #0d1930 0%, #070d1b 100%);
  border: 1.5px solid rgba(244, 196, 78, 0.36); padding: 20px 24px 16px 24px;
  display: flex; flex-direction: column; justify-content: space-between;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.50);
}}
.exhibit-main {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; }}
.ex-title {{
  font-size: 15px; font-weight: 700; letter-spacing: 0.14em; color: #f4c44e;
  text-transform: uppercase; border-bottom: 1px solid rgba(244, 196, 78, 0.25); padding-bottom: 9px;
}}
.exhibit-cap {{
  margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(140, 165, 200, 0.18);
  font-size: 16px; color: #cbd7ea; line-height: 1.34;
}}
.bars-wrap {{ display: flex; flex-direction: column; gap: 16px; margin: auto 0; }}
.bar-meta {{ display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 18px; }}
.bar-lbl {{ color: #dce6f5; font-weight: 500; }}
.bar-val {{ color: #f4c44e; font-weight: 700; font-variant-numeric: tabular-nums; }}
.bar-track {{ height: 18px; background: rgba(255, 255, 255, 0.07); border-radius: 5px; overflow: hidden; }}
.bar-fill {{ height: 100%; background: linear-gradient(90deg, #0284c7, #38bdf8); border-radius: 5px; }}
.bar-fill.hi {{ background: linear-gradient(90deg, #d97706, #f4c44e); box-shadow: 0 0 14px rgba(244, 196, 78, 0.5); }}
.scale-note {{ font-size: 12px; letter-spacing: 0.14em; color: #7e93b3; margin-top: 6px; }}
.formula-box {{
  margin: 18px 0; padding: 22px 18px; text-align: center; border-radius: 8px;
  background: rgba(5, 10, 22, 0.85); border: 1px solid rgba(56, 189, 248, 0.45);
  font-family: "Georgia", "Times New Roman", serif; font-size: 32px; color: #ffffff;
}}
.vars-wrap {{ display: flex; flex-direction: column; gap: 10px; margin-bottom: auto; }}
.var-row {{ display: flex; gap: 12px; align-items: baseline; background: rgba(255,255,255,0.035); padding: 9px 13px; border-radius: 6px; }}
.var-sym {{ font-family: "Georgia", serif; font-size: 20px; font-weight: 700; color: #38bdf8; min-width: 78px; }}
.var-desc {{ font-size: 17px; color: #d5e0f0; line-height: 1.26; }}
.tl-wrap {{ display: flex; flex-direction: column; gap: 14px; margin: auto 0; border-left: 2.5px solid rgba(225, 73, 91, 0.48); padding-left: 20px; margin-left: 10px; }}
.tl-item {{ position: relative; display: flex; gap: 14px; align-items: baseline; }}
.tl-dot {{ position: absolute; left: -28px; top: 6px; width: 12px; height: 12px; border-radius: 50%; background: #e1495b; box-shadow: 0 0 8px rgba(225, 73, 91, 0.85); }}
.tl-year {{ font-size: 19px; font-weight: 700; color: #f4c44e; min-width: 68px; }}
.tl-title {{ font-size: 19px; font-weight: 600; color: #ffffff; }}
.tl-det {{ font-size: 15px; color: #adc0dc; margin-top: 2px; }}
.photo-frame {{
  flex: 1; margin: 12px 0 2px 0; border-radius: 8px; overflow: hidden;
  background: #050912; border: 1px solid rgba(148, 163, 184, 0.22);
  display: flex; align-items: center; justify-content: center; padding: 8px; min-height: 0;
}}
.photo-frame img {{ max-width: 100%; max-height: 410px; object-fit: contain; border-radius: 4px; }}
.hero-box {{
  margin: 14px 0; padding: 22px 18px; text-align: center; border-radius: 10px;
  background: radial-gradient(circle at center, rgba(244, 196, 78, 0.16) 0%, rgba(6, 11, 23, 0.90) 78%);
  border: 1px solid rgba(244, 196, 78, 0.45);
}}
.hero-val {{ font-size: 48px; font-weight: 700; color: #f4c44e; letter-spacing: -0.01em; }}
.hero-lbl {{ font-size: 19px; color: #ffffff; margin-top: 6px; font-weight: 500; }}
.stats-wrap {{ display: flex; flex-direction: column; gap: 9px; margin-bottom: auto; }}
.stat-row {{
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 14px; border-radius: 7px; background: rgba(255, 255, 255, 0.04);
  border-left: 3.5px solid #e1495b;
}}
.stat-k {{ font-size: 16px; color: #aebed6; }}
.stat-v {{ font-size: 18px; font-weight: 700; color: #ffffff; }}
</style></head><body>
  <div class="reg-strip"><div class="reg-c"></div><div class="reg-m"></div><div class="reg-y"></div><div class="reg-k"></div></div>
  <div class="hdr">
    <div class="hdr-l">THE FOUR-COLOR VAULT <span>· PANEL PROFITS</span></div>
    <div class="hdr-c">{html_mod.escape(show['badge'])}</div>
    <div class="hdr-r">{html_mod.escape(show['top_right'])}</div>
  </div>
  <div class="stage">
    <div class="prezi-window">
      <div class="corner c-tl"></div><div class="corner c-tr"></div>
      <div class="corner c-bl"></div><div class="corner c-br"></div>
    </div>
    <div class="right-col">{vis_html}</div>
  </div>
</body></html>"""
    _chrome_screenshot(html_doc, W, TOP_H, pf)
    return pf


# ==============================================================================
# 5. V3 LOWER CONSOLE TEMPLATES (WEBSITE HOVER RIM-LIGHT + LARGE 162PX PORTRAITS)
# ==============================================================================
def _cropped_headshot_data_uri(path: Path, box: tuple[int, int, int, int]) -> str:
    """Tightly crop head-and-shoulders square portrait so hosts fill their circular frame squarely."""
    import io
    im = Image.open(path).convert("RGB")
    w, h = im.size
    x0, y0, x1, y1 = box
    crop = im.crop((max(0, x0), max(0, y0), min(w, x1), min(h, y1))).resize((420, 420), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    crop.save(buf, format="JPEG", quality=94)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def render_v3_host_bar_templates(out_dir: Path) -> dict[int, Image.Image]:
    """Render 4 pixel-perfect 1920x384 lower-console states in headless Chrome using the
    EXACT multi-layered website hover rim-light from panel-profits/app/globals.css:
      state 0: Marcus active (Cerulean rim-light on box & portrait), Elena dimmed
      state 1: Elena active (Archival Crimson rim-light on box & portrait), Marcus dimmed
      state 2: BOTH active (quick back-and-forth exchanges & theme intro/outro)
      state 3: Both poised/idle (silence)
    """
    # Tight head-and-shoulders square crops from 896x1200 studio photos so faces sit squarely in the 162px circles!
    m_uri = _cropped_headshot_data_uri(BRAND_DIR / "host-marcus-vance.jpg", (180, 290, 720, 830))
    e_uri = _cropped_headshot_data_uri(BRAND_DIR / "host-elena-rostovo.jpg", (210, 235, 750, 775))

    states = {
        0: ("active", "dim"),
        1: ("dim", "active"),
        2: ("active", "active"),
        3: ("idle", "idle"),
    }
    imgs = {}
    for st, (m_cls, e_cls) in states.items():
        html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {W}px; height: {BAR_H}px; overflow: hidden;
  background: linear-gradient(180deg, #070c17 0%, #04070e 100%);
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #f4f7fc;
}}
.top-seam {{
  height: 2px; width: 100%;
  background: linear-gradient(90deg, #38bdf8 0%, #e1495b 38%, #f4c44e 72%, #334155 100%);
  opacity: 0.72;
}}
.console {{
  height: {BAR_H - 10}px; padding: 18px 44px 12px 44px;
  display: flex; gap: 28px; align-items: stretch;
}}
.host-card {{
  flex: 1; border-radius: 16px; padding: 16px 22px 14px 22px;
  display: flex; flex-direction: column; justify-content: space-between;
  background: linear-gradient(180deg, #0c1528 0%, #070d1a 100%);
  border: 1.5px solid rgba(90, 112, 148, 0.28);
  position: relative;
}}
/* EXACT WEBSITE HOVER RIM-LIGHT (panel-profits/app/globals.css .equity-card:hover) */
.host-card.marcus.active {{
  border: 2px solid #38bdf8;
  background: linear-gradient(180deg, #0f1d36 0%, #081122 100%);
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.90),
    0 0 3px #38bdf8,
    0 0 14px rgba(56, 189, 248, 0.90),
    0 0 30px rgba(56, 189, 248, 0.52),
    inset 0 0 24px rgba(56, 189, 248, 0.20);
}}
.host-card.elena.active {{
  border: 2px solid #e1495b;
  background: linear-gradient(180deg, #1b1122 0%, #0b0c18 100%);
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.90),
    0 0 3px #e1495b,
    0 0 14px rgba(225, 73, 91, 0.90),
    0 0 30px rgba(225, 73, 91, 0.52),
    inset 0 0 24px rgba(225, 73, 91, 0.20);
}}
.host-card.dim {{
  opacity: 0.44;
  border-color: rgba(70, 86, 114, 0.24);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.65);
}}
.host-card.idle {{
  opacity: 0.78;
}}

.top-row {{ display: flex; align-items: center; gap: 20px; height: 164px; }}
.elena .top-row {{ flex-direction: row-reverse; }}

.avatar-wrap {{
  width: 162px; height: 162px; border-radius: 50%; padding: 4px; flex-shrink: 0;
  background: rgba(84, 102, 132, 0.45);
}}
.marcus.active .avatar-wrap {{
  background: linear-gradient(135deg, #7dd3fc, #38bdf8, #0284c7);
  box-shadow: 0 0 10px #38bdf8, 0 0 28px rgba(56, 189, 248, 0.78);
}}
.elena.active .avatar-wrap {{
  background: linear-gradient(135deg, #fda4af, #e1495b, #9f1239);
  box-shadow: 0 0 10px #e1495b, 0 0 28px rgba(225, 73, 91, 0.78);
}}
.avatar-wrap img {{
  width: 154px; height: 154px; border-radius: 50%; object-fit: cover; object-position: 50% 50%; display: block;
}}
.dim .avatar-wrap img {{ filter: brightness(0.68) saturate(0.65); }}

.meta-col {{ flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; }}
.elena .meta-col {{ align-items: flex-end; text-align: right; }}
.name-row {{ display: flex; align-items: center; gap: 12px; }}
.elena .name-row {{ flex-direction: row-reverse; }}
.host-name {{ font-size: 27px; font-weight: 700; color: #ffffff; letter-spacing: 0.01em; }}
.role-pill {{
  font-size: 11px; font-weight: 700; letter-spacing: 0.14em; padding: 3px 10px;
  border-radius: 999px; text-transform: uppercase;
}}
.marcus .role-pill {{ color: #7dd3fc; background: rgba(56,189,248,0.14); border: 1px solid rgba(56,189,248,0.45); }}
.elena .role-pill {{ color: #fda4af; background: rgba(225,73,91,0.14); border: 1px solid rgba(225,73,91,0.45); }}
.cred-1 {{ font-size: 15px; color: #b6c6de; }}
.cred-2 {{ font-size: 14px; font-weight: 600; color: #f4c44e; margin-bottom: 6px; }}

/* Recessed Season 1 Multi-Bar Sound Meter Bay (bars drawn live per frame in Python!) */
.meter-bay {{
  width: 100%; height: 42px; border-radius: 8px;
  background: rgba(4, 8, 17, 0.86); border: 1px solid rgba(90, 112, 148, 0.28);
}}

/* Dedicated Per-Host Spoken-Word Subtitle Well directly underneath talking head */
.sub-well {{
  height: 128px; border-radius: 10px; margin-top: 10px;
  background: rgba(4, 8, 16, 0.78); border: 1px solid rgba(100, 122, 158, 0.22);
}}
.marcus.active .sub-well {{ border-color: rgba(56, 189, 248, 0.34); }}
.elena.active .sub-well {{ border-color: rgba(225, 73, 91, 0.34); }}

.prog-track {{
  height: 8px; width: 100%; background: #0f172a;
}}
</style></head><body>
  <div class="top-seam"></div>
  <div class="console">
    <div class="host-card marcus {m_cls}">
      <div class="top-row">
        <div class="avatar-wrap"><img src="{m_uri}" /></div>
        <div class="meta-col">
          <div class="name-row"><div class="host-name">Marcus Vance</div><div class="role-pill">Market Quant</div></div>
          <div class="cred-1">Market Quant · Senior Desk Analyst</div>
          <div class="cred-2">Medallion Renaissance · New York Office</div>
          <div class="meter-bay"></div>
        </div>
      </div>
      <div class="sub-well"></div>
    </div>

    <div class="host-card elena {e_cls}">
      <div class="top-row">
        <div class="avatar-wrap"><img src="{e_uri}" /></div>
        <div class="meta-col">
          <div class="name-row"><div class="host-name">Dr. Elena Rostovo</div><div class="role-pill">Art Historian</div></div>
          <div class="cred-1">Art Conservationist &amp; Art Historian · Tenured Professor</div>
          <div class="cred-2">Whitfield University</div>
          <div class="meter-bay"></div>
        </div>
      </div>
      <div class="sub-well"></div>
    </div>
  </div>
  <div class="prog-track"></div>
</body></html>"""
        pf = out_dir / f"host_bar_state_{st}.png"
        _chrome_screenshot(html_doc, W, BAR_H, pf)
        imgs[st] = Image.open(pf).convert("RGB")
    return imgs


# ==============================================================================
# 6. LIVE SEASON-1 MULTI-BAR SOUND METERS + DUAL-LIT RAPID EXCHANGE TIMELINE
# ==============================================================================
def compute_v3_meters_and_states(
    mixed_arr: np.ndarray,
    sr: int,
    turns: list[dict],
    time_offset: float,
    speech_dur: float,
    fps: int = 12,
    n_bars: int = 24,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Compute per-frame:
      - state[fi] in {0: Marcus, 1: Elena, 2: BOTH (rapid exchange / music), 3: idle}
      - m_bars[fi, n_bars] in [0..1] (Marcus 24-band voice equalizer bar heights)
      - e_bars[fi, n_bars] in [0..1] (Elena 24-band voice equalizer bar heights)
    """
    mono = mixed_arr.mean(axis=1)
    hop = sr // fps
    n_frames = max(1, int(math.ceil(len(mono) / hop)))
    nfft = 2048
    win = np.hanning(nfft).astype(np.float32)

    # 24 log-spaced vocal frequency bands (95Hz .. 5200Hz)
    freqs = np.fft.rfftfreq(nfft, d=1.0 / sr)
    edges = np.geomspace(95.0, 5200.0, n_bars + 1)
    band_slices = []
    for b in range(n_bars):
        idx = np.where((freqs >= edges[b]) & (freqs < edges[b + 1]))[0]
        if len(idx) == 0:
            idx = np.array([int(np.argmin(np.abs(freqs - edges[b])))])
        band_slices.append(idx)

    raw_bands = np.zeros((n_frames, n_bars), dtype=np.float32)
    rms_all = np.zeros(n_frames, dtype=np.float32)
    for fi in range(n_frames):
        s0 = fi * hop
        seg = mono[s0:s0 + nfft]
        if len(seg) < nfft:
            seg = np.pad(seg, (0, nfft - len(seg)))
        rms_all[fi] = float(np.sqrt(np.mean(seg * seg)))
        mag = np.abs(np.fft.rfft(seg * win))
        for b, sl in enumerate(band_slices):
            raw_bands[fi, b] = float(np.mean(mag[sl]))

    # Normalize each band smoothly so all 24 bars dance crisply without pegging
    p96 = np.maximum(np.percentile(raw_bands, 97, axis=0), 1200.0)
    floor = np.percentile(raw_bands, 12, axis=0) + 120.0
    norm_bands = np.clip((raw_bands - floor) / np.maximum(1.0, p96 - floor), 0.0, 1.0) ** 0.58

    # Smooth attack / gentle release for crisp Season 1 broadcast meter feel
    smooth_bands = np.zeros_like(norm_bands)
    cur = np.zeros(n_bars, dtype=np.float32)
    for fi in range(n_frames):
        tgt = norm_bands[fi]
        cur = np.where(tgt > cur, 0.72 * tgt + 0.28 * cur, 0.36 * tgt + 0.64 * cur)
        smooth_bands[fi] = cur

    # Build per-frame active speaker flags (m_on, e_on) with rapid-exchange dual illumination!
    m_on = np.zeros(n_frames, dtype=bool)
    e_on = np.zeros(n_frames, dtype=bool)

    intro_end_f = min(n_frames, int(time_offset * fps))
    outro_start_f = min(n_frames, int((time_offset + speech_dur) * fps))

    # Theme intro & outro: BOTH hosts glow warmly
    m_on[:intro_end_f] = True
    e_on[:intro_end_f] = True
    m_on[outro_start_f:] = True
    e_on[outro_start_f:] = True

    for ti, tr in enumerate(turns):
        t0 = float(tr["start"]) + time_offset
        t1 = float(tr["end"]) + time_offset
        f0 = max(intro_end_f, int(math.floor(t0 * fps)))
        f1 = min(outro_start_f, int(math.ceil(t1 * fps)) + 1)
        if tr["spk"] == 0:
            m_on[f0:f1] = True
        else:
            e_on[f0:f1] = True

        # Rapid back-and-forth exchange detection! If next turn is the OTHER speaker within 0.85s,
        # keep BOTH cards illuminated through the lively handoff/interruption window!
        if ti + 1 < len(turns):
            nxt = turns[ti + 1]
            if nxt["spk"] != tr["spk"]:
                gap = float(nxt["start"]) - float(tr["end"])
                if gap <= 0.85:
                    # Dual-lit overlap zone: last 0.35s of current turn + gap + first 0.55s of next turn
                    d0 = max(intro_end_f, int((t1 - 0.35) * fps))
                    d1 = min(outro_start_f, int((float(nxt["start"]) + time_offset + 0.55) * fps))
                    m_on[d0:d1] = True
                    e_on[d0:d1] = True

    states = np.full(n_frames, 3, dtype=np.int32)
    both = m_on & e_on
    only_m = m_on & (~e_on)
    only_e = e_on & (~m_on)
    states[only_m] = 0
    states[only_e] = 1
    states[both] = 2

    # Fill tiny 1-3 frame silence gaps with previous active speaker so rim-light never flickers nervously
    last_st = 2
    for fi in range(n_frames):
        if states[fi] == 3:
            states[fi] = last_st
        else:
            last_st = int(states[fi])

    # Route vocal meter bars strictly to whichever host(s) are speaking!
    m_bars = np.zeros_like(smooth_bands)
    e_bars = np.zeros_like(smooth_bands)
    for fi in range(n_frames):
        st = states[fi]
        if st == 0:
            m_bars[fi] = smooth_bands[fi]
        elif st == 1:
            e_bars[fi] = smooth_bands[fi]
        elif st == 2:
            # During intro/outro music or rapid exchange, pulse both cleanly
            scale = 0.72 if (fi < intro_end_f or fi >= outro_start_f) else 0.92
            m_bars[fi] = smooth_bands[fi] * scale
            e_bars[fi] = smooth_bands[fi] * scale

    return states, m_bars, e_bars


def render_v3_lower_bar_video(
    mixed_arr: np.ndarray,
    sr: int,
    turns: list[dict],
    time_offset: float,
    speech_dur: float,
    templates: dict[int, Image.Image],
    out_mp4: Path,
    fps: int = 12,
):
    """Render the live 1920x384 lower console bar with website rim-light switching,
    24-bar Season-1-style voice meters per host, and 4-color progress bar."""
    n_bars = 24
    states, m_bars, e_bars = compute_v3_meters_and_states(
        mixed_arr, sr, turns, time_offset, speech_dur, fps=fps, n_bars=n_bars,
    )
    total_dur = len(mixed_arr) / sr
    n_frames = len(states)

    # Exact meter bay geometry (verified from HTML layout):
    # Left card: x=44..946, padding 22 -> inner x=66..924; avatar 138 + gap 20 = 158 -> meter x=224..924 (w=700)
    # Right card: x=974..1876, padding 22 -> inner x=996..1854; avatar on right 138 + gap 20 -> meter x=996..1696 (w=700)
    # Vertical: top-seam(2) + pad-top(18) + card-pad(16) + top-row(146): meter sits at bottom of meta-col -> y=128..164
    M_X0, E_X0 = 258, 1006
    METER_W = 656
    Y_BOT = 179
    MAX_H = 31
    SLOT_W = METER_W / n_bars
    BAR_W = max(14, int(SLOT_W - 7))

    proc = subprocess.Popen(
        [
            FFMPEG, "-y", "-v", "error",
            "-f", "rawvideo", "-vcodec", "rawvideo",
            "-s", f"{W}x{BAR_H}", "-pix_fmt", "rgb24", "-r", str(fps),
            "-i", "-",
            "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1400k", "-pix_fmt", "yuv420p",
            str(out_mp4),
        ],
        stdin=subprocess.PIPE,
    )

    # Pre-convert templates to contiguous uint8 NumPy arrays for 10x faster vectorized bar rendering!
    tpl_np = {k: np.ascontiguousarray(np.array(v, dtype=np.uint8)) for k, v in templates.items()}
    col_gold = np.array(GOLD, dtype=np.uint8)
    col_amber = np.array(AMBER, dtype=np.uint8)
    col_crim = np.array(CRIMSON, dtype=np.uint8)
    col_cer = np.array(CERULEAN, dtype=np.uint8)
    col_m_base = np.array((32, 48, 74), dtype=np.uint8)
    col_e_base = np.array((46, 36, 54), dtype=np.uint8)
    m_xs = [int(M_X0 + b * SLOT_W) for b in range(n_bars)]
    e_xs = [int(E_X0 + b * SLOT_W) for b in range(n_bars)]
    w_t1 = W // 3
    w_t2 = (2 * W) // 3

    print(f"[BAR] Rendering {n_frames} lower-console frames ({total_dur/60:.1f}m @ {fps}fps -> 24fps, NumPy fast path)...", flush=True)
    t_start = time.time()
    for fi in range(n_frames):
        st = int(states[fi])
        buf = tpl_np[st].copy()

        mv = m_bars[fi]
        for b in range(n_bars):
            bx = m_xs[b]
            buf[Y_BOT - 3:Y_BOT, bx:bx + BAR_W] = col_m_base
            h_px = int(round(float(mv[b]) * MAX_H))
            if h_px > 2:
                col = col_gold if h_px < 19 else (col_amber if h_px < 25 else col_crim)
                buf[Y_BOT - h_px:Y_BOT, bx:bx + BAR_W] = col

        ev = e_bars[fi]
        for b in range(n_bars):
            bx = e_xs[b]
            buf[Y_BOT - 3:Y_BOT, bx:bx + BAR_W] = col_e_base
            h_px = int(round(float(ev[b]) * MAX_H))
            if h_px > 2:
                col = col_gold if h_px < 19 else (col_amber if h_px < 25 else col_crim)
                buf[Y_BOT - h_px:Y_BOT, bx:bx + BAR_W] = col

        pw = int(W * (fi / max(1, n_frames - 1)))
        if pw > 0:
            buf[BAR_H - 7:BAR_H, 0:min(pw, w_t1)] = col_cer
            if pw > w_t1:
                buf[BAR_H - 7:BAR_H, w_t1:min(pw, w_t2)] = col_crim
            if pw > w_t2:
                buf[BAR_H - 7:BAR_H, w_t2:pw] = col_gold

        proc.stdin.write(buf.tobytes())

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg V3 lower-bar pipe failed (code {rc})")
    print(f"[BAR] Rendered lower console bar in {time.time() - t_start:.1f}s.", flush=True)


# ==============================================================================
# 7. PER-HOST PIXEL-LOCKED SUBTITLES UNDERNEATH EACH TALKING HEAD (ASS / libass)
# ==============================================================================
def _ass_ts(sec: float) -> str:
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60.0
    return f"{h}:{m:02d}:{s:05.2f}"


def _ass_esc(txt: str) -> str:
    return txt.replace("\\", "\\\\").replace("{", "\\{").replace("}", "\\}")


def build_per_host_ass(labeled_words: list[dict], time_offset: float, out_ass: Path, max_dur: float):
    """Print each host's spoken words directly underneath THEIR OWN talking head!
    - MarcusSub: inside Marcus's left card caption well (x=82..908, y=912..1026)
    - ElenaSub:  inside Elena's right card caption well (x=1012..1838, y=912..1026)
    - Generous line spacing, pixel-locked Bold=0 (zero jitter), Warm Gold on-beat word highlight!
    """
    # Alignment=7 (top-left inside margins), MarginV=904 places top of 2-line block neatly inside the
    # 146px sub-well (which sits at screen y = 696 + 192 = 888 .. 1034)!
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
ScaledBorderAndShadow: yes
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: MarcusSub,Helvetica Neue,32,&H00DCE4F0,&H004EC4F4,&H00060B15,&H80000000,0,0,0,0,100,100,0.4,0,1,1.6,0.8,7,90,1012,934,1
Style: ElenaSub,Helvetica Neue,32,&H00DCE4F0,&H004EC4F4,&H00060B15,&H80000000,0,0,0,0,100,100,0.4,0,1,1.6,0.8,7,1020,82,934,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    # Group consecutive words by the SAME speaker into clean 2-line blocks (<= 88 chars total, <= 15 words)
    blocks = []
    cur = []
    cur_len = 0
    for w in labeled_words:
        wt = fix_canon_spelling(str(w.get("word", "")).strip())
        if not wt:
            continue
        spk = int(w.get("spk", 0))
        t0 = float(w["start"]) + time_offset
        t1 = max(t0 + 0.08, float(w["end"]) + time_offset)
        if t0 >= max_dur:
            break
        if cur:
            same_spk = (spk == cur[0]["spk"])
            gap = t0 - cur[-1]["t1"]
            if (not same_spk) or (cur_len + len(wt) + 1 > 78) or len(cur) >= 14 or gap > 0.80:
                blocks.append(cur)
                cur, cur_len = [], 0
        cur.append({"w": wt, "t0": t0, "t1": min(max_dur, t1), "spk": spk})
        cur_len += len(wt) + 1
    if cur:
        blocks.append(cur)

    # Split each block into 2 clean stationary lines (max ~44 chars per line) so word positions NEVER shift!
    # ASS BGR color codes:
    #   Upcoming / unlit word: calm silver-slate &H00A6B4C8&
    #   Active on-beat word:   Warm Process Gold &H004EC4F4& (clearly distinct from Cerulean slide bullets!)
    #   Already-spoken word:   crisp white       &H00FFFFFF&
    COL_UNLIT = r"{\c&H009EB0C6&\3c&H00060B15&}"
    COL_LIGHT = r"{\c&H004EC4F4&\3c&H00183D58&}"
    COL_DONE = r"{\c&H00FFFFFF&\3c&H00060B15&}"

    events = []
    # Track next block start PER SPEAKER so Marcus's line stays visible for a beat even if Elena starts on the right!
    for bi, blk in enumerate(blocks):
        spk = blk[0]["spk"]
        style = "MarcusSub" if spk == 0 else "ElenaSub"
        layer = 0 if spk == 0 else 1

        next_same_spk_t = max_dur
        for bj in range(bi + 1, len(blocks)):
            if blocks[bj][0]["spk"] == spk:
                next_same_spk_t = blocks[bj][0]["t0"]
                break

        # Precompute fixed line break index once for this block
        line_break_after = -1
        acc = 0
        if sum(len(x["w"]) + 1 for x in blk) > 40:
            for idx, x in enumerate(blk):
                acc += len(x["w"]) + (1 if idx else 0)
                if acc >= 37 and idx < len(blk) - 1:
                    line_break_after = idx
                    break

        for wi, wobj in enumerate(blk):
            ev_s = wobj["t0"]
            if wi + 1 < len(blk):
                ev_e = min(next_same_spk_t - 0.04, max(ev_s + 0.05, blk[wi + 1]["t0"]))
            else:
                ev_e = min(next_same_spk_t - 0.04, wobj["t1"] + 0.45, max_dur)
            if ev_e <= ev_s + 0.02:
                continue

            pieces = []
            for j, x in enumerate(blk):
                esc = _ass_esc(x["w"])
                if j < wi:
                    tok = COL_DONE + esc
                elif j == wi:
                    tok = COL_LIGHT + esc
                else:
                    tok = COL_UNLIT + esc
                if j > 0:
                    if j - 1 == line_break_after:
                        pieces.append(r"\N" + tok)
                    else:
                        pieces.append(" " + tok)
                else:
                    pieces.append(tok)
            events.append((layer, style, ev_s, ev_e, "".join(pieces)))

    # Strict per-layer monotonic non-overlap clamp (prevents ASS collision push-down when Whisper emits identical word timestamps!)
    by_layer = {0: [], 1: []}
    for ev in events:
        by_layer[ev[0]].append(list(ev))
    final_lines = []
    for lyr in (0, 1):
        arr = sorted(by_layer[lyr], key=lambda x: x[2])
        for idx in range(len(arr)):
            s0 = arr[idx][2]
            e0 = arr[idx][3]
            if idx + 1 < len(arr):
                nxt_s = arr[idx + 1][2]
                if e0 > nxt_s:
                    e0 = nxt_s
            if e0 - s0 < 0.01:
                continue
            final_lines.append(f"Dialogue: {lyr},{_ass_ts(s0)},{_ass_ts(e0)},{arr[idx][1]},,0,0,0,,{arr[idx][4]}")

    out_ass.write_text(header + "\n".join(final_lines) + "\n", encoding="utf8")
    print(f"[SUBS] Wrote {len(final_lines)} non-overlapping per-host pixel-locked ASS events ({len(blocks)} blocks).", flush=True)


# ==============================================================================
# 7B. PPTX -> 1098x594 PNG EXPORTER + WHISPER CUE SYNC + 2s PREZI ZOOM TRACK
# ==============================================================================
PREZI_W, PREZI_H = 1098, 594


def export_pptx_to_pngs_1098x594(pptx_path: Path, out_dir: Path) -> list[dict]:
    """Parse ANY .pptx via Python stdlib (zipfile + ElementTree — zero external deps!)
    and render each slide via headless Chrome to a razor-sharp 1098x594 PNG."""
    import xml.etree.ElementTree as ET
    import zipfile

    out_dir.mkdir(parents=True, exist_ok=True)
    ns = {
        "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
        "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
        "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
        "rel": "http://schemas.openxmlformats.org/package/2006/relationships",
    }

    with zipfile.ZipFile(pptx_path, "r") as zf:
        pres_xml = ET.fromstring(zf.read("ppt/presentation.xml"))
        sld_sz = pres_xml.find("p:sldSz", ns)
        sw_emu = int(sld_sz.attrib.get("cx", "12192000")) if sld_sz is not None else 12192000
        sh_emu = int(sld_sz.attrib.get("cy", "6596380")) if sld_sz is not None else 6596380
        sx = PREZI_W / float(sw_emu)
        sy = PREZI_H / float(sh_emu)
        pt_scale = (PREZI_W / (sw_emu / 914400.0)) / 72.0  # exact CSS px per PowerPoint pt

        rels_xml = ET.fromstring(zf.read("ppt/_rels/presentation.xml.rels"))
        rid_to_target = {
            el.attrib["Id"]: el.attrib["Target"]
            for el in rels_xml.findall("rel:Relationship", ns)
        }
        sld_ids = pres_xml.findall(".//p:sldIdLst/p:sldId", ns)
        slide_paths = []
        for sid in sld_ids:
            rid = sid.attrib.get(f"{{{ns['r']}}}id", "")
            tgt = rid_to_target.get(rid, "")
            if tgt:
                slide_paths.append("ppt/" + tgt.lstrip("/"))

        exported = []
        for idx, spath in enumerate(slide_paths):
            sxml = ET.fromstring(zf.read(spath))
            # Load slide-level relationships for any embedded images
            srels_path = spath.replace("ppt/slides/", "ppt/slides/_rels/") + ".rels"
            srels = {}
            if srels_path in zf.namelist():
                sr_xml = ET.fromstring(zf.read(srels_path))
                for el in sr_xml.findall("rel:Relationship", ns):
                    srels[el.attrib["Id"]] = el.attrib["Target"]

            # Background fill
            bg_hex = "#0a0f1c"
            bg_srgb = sxml.find(".//p:bg//a:solidFill/a:srgbClr", ns)
            if bg_srgb is not None and bg_srgb.attrib.get("val"):
                bg_hex = "#" + bg_srgb.attrib["val"]

            layers_html = []
            text_chunks = []

            sp_tree = sxml.find(".//p:cSld/p:spTree", ns)
            if sp_tree is not None:
                for child in list(sp_tree):
                    tag_local = child.tag.split("}")[-1]
                    if tag_local == "pic":
                        xfrm = child.find(".//p:spPr/a:xfrm", ns)
                        blip = child.find(".//a:blip", ns)
                        if xfrm is None or blip is None:
                            continue
                        off = xfrm.find("a:off", ns)
                        ext = xfrm.find("a:ext", ns)
                        if off is None or ext is None:
                            continue
                        x = float(off.attrib.get("x", 0)) * sx
                        y = float(off.attrib.get("y", 0)) * sy
                        w = float(ext.attrib.get("cx", 0)) * sx
                        h = float(ext.attrib.get("cy", 0)) * sy
                        rid = blip.attrib.get(f"{{{ns['r']}}}embed", "")
                        tgt = srels.get(rid, "")
                        mpath = os.path.normpath(os.path.join(os.path.dirname(spath), tgt)).replace("\\", "/")
                        if mpath in zf.namelist():
                            raw = zf.read(mpath)
                            ext_m = "png" if mpath.lower().endswith(".png") else "jpeg"
                            uri = f"data:image/{ext_m};base64," + base64.b64encode(raw).decode("ascii")
                            layers_html.append(
                                f'<img src="{uri}" style="position:absolute;left:{x:.1f}px;top:{y:.1f}px;width:{w:.1f}px;height:{h:.1f}px;object-fit:contain;" />'
                            )
                        continue

                    if tag_local != "sp":
                        continue
                    sp_pr = child.find("p:spPr", ns)
                    if sp_pr is None:
                        continue
                    xfrm = sp_pr.find("a:xfrm", ns)
                    if xfrm is None:
                        continue
                    off = xfrm.find("a:off", ns)
                    ext = xfrm.find("a:ext", ns)
                    if off is None or ext is None:
                        continue
                    x = float(off.attrib.get("x", 0)) * sx
                    y = float(off.attrib.get("y", 0)) * sy
                    w = float(ext.attrib.get("cx", 0)) * sx
                    h = float(ext.attrib.get("cy", 0)) * sy

                    # Shape fill & outline
                    fill_css = "background:transparent;"
                    sfill = sp_pr.find("a:solidFill/a:srgbClr", ns)
                    if sfill is not None and sfill.attrib.get("val"):
                        fill_css = f"background:#{sfill.attrib['val']};"

                    border_css = ""
                    ln = sp_pr.find("a:ln", ns)
                    if ln is not None and ln.find("a:noFill", ns) is None:
                        lclr = ln.find("a:solidFill/a:srgbClr", ns)
                        if lclr is not None and lclr.attrib.get("val"):
                            lw_emu = int(ln.attrib.get("w", "12700"))
                            lw_px = max(1.0, (lw_emu / 12700.0) * pt_scale)
                            border_css = f"border:{lw_px:.1f}px solid #{lclr.attrib['val']};border-radius:10px;"

                    # Text body paragraphs
                    p_html = []
                    tx_body = child.find("p:txBody", ns)
                    if tx_body is not None:
                        for para in tx_body.findall("a:p", ns):
                            ppr = para.find("a:pPr", ns)
                            def_rpr = ppr.find("a:defRPr", ns) if ppr is not None else None
                            spc_after = 0.0
                            if ppr is not None:
                                sa = ppr.find("a:spcAft/a:spcPts", ns)
                                if sa is not None and sa.attrib.get("val"):
                                    spc_after = (int(sa.attrib["val"]) / 100.0) * pt_scale
                            align_css = ""
                            if ppr is not None and ppr.attrib.get("algn"):
                                amap = {"ctr": "center", "r": "right", "l": "left"}
                                align_css = f"text-align:{amap.get(ppr.attrib['algn'], 'left')};"

                            runs = para.findall("a:r", ns)
                            spans = []
                            para_txt_parts = []
                            for r in runs:
                                t_el = r.find("a:t", ns)
                                if t_el is None or not t_el.text:
                                    continue
                                rtxt = fix_canon_spelling(t_el.text)
                                para_txt_parts.append(rtxt)
                                rpr = r.find("a:rPr", ns)
                                src_pr = rpr if rpr is not None else def_rpr
                                fsz_px = 18.0
                                fbold = "400"
                                fcol = "#f5f7fa"
                                if src_pr is not None:
                                    if src_pr.attrib.get("sz"):
                                        fsz_px = (int(src_pr.attrib["sz"]) / 100.0) * pt_scale
                                    elif def_rpr is not None and def_rpr.attrib.get("sz"):
                                        fsz_px = (int(def_rpr.attrib["sz"]) / 100.0) * pt_scale
                                    if src_pr.attrib.get("b") == "1" or (def_rpr is not None and def_rpr.attrib.get("b") == "1"):
                                        fbold = "700"
                                    clr = src_pr.find("a:solidFill/a:srgbClr", ns)
                                    if clr is None and def_rpr is not None:
                                        clr = def_rpr.find("a:solidFill/a:srgbClr", ns)
                                    if clr is not None and clr.attrib.get("val"):
                                        fcol = "#" + clr.attrib["val"]
                                spans.append(
                                    f'<span style="font-size:{fsz_px:.1f}px;font-weight:{fbold};color:{fcol};">{html_mod.escape(rtxt)}</span>'
                                )
                            if para_txt_parts:
                                text_chunks.append("".join(para_txt_parts))
                                p_html.append(
                                    f'<div style="line-height:1.28;margin-bottom:{spc_after:.1f}px;{align_css}">{"".join(spans)}</div>'
                                )

                    layers_html.append(
                        f'<div style="position:absolute;left:{x:.1f}px;top:{y:.1f}px;width:{w:.1f}px;height:{h:.1f}px;{fill_css}{border_css}overflow:hidden;">{"".join(p_html)}</div>'
                    )

            html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {PREZI_W}px; height: {PREZI_H}px; overflow: hidden;
  background: {bg_hex}; position: relative;
  font-family: "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}}
</style></head><body>{''.join(layers_html)}</body></html>"""
            png_path = out_dir / f"pptx_slide_{idx+1:02d}_1098x594.png"
            _chrome_screenshot(html_doc, PREZI_W, PREZI_H, png_path)
            exported.append({
                "idx": idx,
                "png": str(png_path),
                "text": " | ".join(text_chunks[:8]),
            })

    print(f"[PPTX] Exported {len(exported)} slides from {pptx_path.name} -> {PREZI_W}x{PREZI_H} PNGs.", flush=True)
    return exported


def sync_pptx_slides_to_whisper(
    pptx_slides: list[dict],
    tx: dict,
    right_slides: list[dict],
    time_offset: float,
    total_dur: float,
    cache_path: Path,
    force: bool = False,
) -> list[dict]:
    """Use GPT-4o to align every .pptx slide to its exact Whisper transcript trigger cue,
    synced alongside the Top-Right Museum Exhibit Cards."""
    if cache_path.exists() and not force:
        return json.loads(cache_path.read_text(encoding="utf8"))

    dur = float(tx["duration_sec"])
    segs = tx.get("segments") or []
    # Sample/compress transcript cleanly so GPT-4o sees the full episode arc
    tx_lines = [f"[{s['start']:.1f}s] {s['text']}" for s in segs]
    tx_blob = "\n".join(tx_lines)
    if len(tx_blob) > 42000:
        step = max(1, len(tx_lines) // 450)
        tx_blob = "\n".join(tx_lines[::step])

    right_summary = "\n".join(
        f"  [{r['start_sec']:.1f}s..{r['end_sec']:.1f}s] {r['kicker']} — {r['headline']}"
        for r in right_slides
    )
    deck_summary = "\n".join(
        f"  Slide {s['idx']+1}: {s['text'][:240]}"
        for s in pptx_slides
    )

    prompt = f"""You are syncing a {len(pptx_slides)}-slide presentation deck to a {dur:.1f}-second podcast transcript for "The Four-Color Vault".

PPTX SLIDES (in order 1..{len(pptx_slides)}):
{deck_summary}

TOP-RIGHT MUSEUM EXHIBIT CARD TIMELINE (already synced to the audio):
{right_summary}

TASK:
Assign an exact `trigger_sec` (float seconds in raw audio time, from 0.0 to {dur - 30.0:.1f}) for EACH slide 1..{len(pptx_slides)} so that:
- Slide 1 triggers at `8.0` (immediately when the title card ends).
- Each subsequent slide triggers at the exact moment in the Whisper transcript where the hosts begin discussing that slide's topic (and when helpful, snapped cleanly near the matching Top-Right Exhibit Card transition!).
- If the final slide is a toolkit / CTA / outro slide, trigger it when the hosts enter the final commercial/closing section (or ~90–120s before the end).
- Timestamps MUST be strictly increasing with at least 20s between slides.

Return ONLY valid JSON: {{"cues": [{{"slide_num": 1, "trigger_sec": 8.0, "reason": "..."}}]}}

TRANSCRIPT:
{tx_blob}
"""
    body = json.dumps({
        "model": "gpt-4o",
        "temperature": 0.15,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You align presentation slide cues to podcast Whisper timestamps in strict JSON."},
            {"role": "user", "content": prompt},
        ],
    }).encode("utf8")
    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=body,
        method="POST",
        headers={"Authorization": f"Bearer {OPENAI_KEY}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        raw = json.loads(resp.read().decode("utf8"))
    raw_cues = json.loads(raw["choices"][0]["message"]["content"]).get("cues") or []
    by_num = {int(c["slide_num"]): float(c["trigger_sec"]) for c in raw_cues if "slide_num" in c}

    # Build sanitized monotonic broadcast-time cues (adding time_offset!)
    title_hold = time_offset + 8.0
    n = len(pptx_slides)
    out = []
    for i, s in enumerate(pptx_slides):
        if i == 0:
            t_b = title_hold
        else:
            raw_t = by_num.get(i + 1, (dur * i) / n)
            t_b = max(out[-1]["trigger_sec"] + 20.0, min(total_dur - (n - i) * 20.0, raw_t + time_offset))
        out.append({
            "idx": i,
            "slide_num": i + 1,
            "png": s["png"],
            "trigger_sec": round(t_b, 2),
            "text": s["text"][:140],
        })
    cache_path.write_text(json.dumps(out, indent=2), encoding="utf8")
    for c in out:
        print(f"  [PPTX CUE] Slide {c['slide_num']:02d} @ {c['trigger_sec']:7.1f}s ({c['trigger_sec']/60:5.2f}m) | {c['text'][:72]}", flush=True)
    return out


def _zoom_crop_pil(im: Image.Image, scale: float) -> Image.Image:
    """Scale image smoothly around center to exact PREZI_W x PREZI_H (scale > 1 zooms in, scale < 1 zooms out onto BG)."""
    if abs(scale - 1.0) < 1e-4:
        return im
    nw = max(16, int(round(PREZI_W * scale)))
    nh = max(16, int(round(PREZI_H * scale)))
    scaled = im.resize((nw, nh), Image.Resampling.LANCZOS)
    if scale > 1.0:
        x0 = (nw - PREZI_W) // 2
        y0 = (nh - PREZI_H) // 2
        return scaled.crop((x0, y0, x0 + PREZI_W, y0 + PREZI_H))
    canvas = Image.new("RGB", (PREZI_W, PREZI_H), (10, 15, 28))
    x0 = (PREZI_W - nw) // 2
    y0 = (PREZI_H - nh) // 2
    canvas.paste(scaled, (x0, y0))
    return canvas


def build_prezi_zoom_track_mp4(
    pptx_cues: list[dict],
    title_hold: float,
    total_dur: float,
    out_mp4: Path,
    work_dir: Path,
    zoom_sec: float = 2.0,
    fps: int = 24,
):
    """Build a crisp 1098x594 @ 24fps Top-Left Prezi video track:
      - Smooth 2.0-second cubic-ease-out Prezi zoom-in transition on EVERY slide trigger!
      - Clean static hold of each 1098x594 slide PNG until the next Whisper section cue fires."""
    seg_dir = work_dir / "prezi_zoom_segs"
    if seg_dir.exists():
        shutil.rmtree(seg_dir, ignore_errors=True)
    seg_dir.mkdir(parents=True, exist_ok=True)

    concat_list = []
    # Pre-title-hold silent dark placeholder (overlay is disabled before title_hold anyway)
    dark_png = seg_dir / "dark_1098x594.png"
    Image.new("RGB", (PREZI_W, PREZI_H), (4, 7, 15)).save(dark_png, "PNG")
    if title_hold > 0.05:
        p_pre = seg_dir / "seg_00_pre.mp4"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-loop", "1", "-t", f"{title_hold:.3f}", "-i", str(dark_png),
            "-r", str(fps), "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1200k", "-pix_fmt", "yuv420p",
            str(p_pre),
        ])
        concat_list.append(p_pre)

    imgs = [Image.open(c["png"]).convert("RGB").resize((PREZI_W, PREZI_H), Image.Resampling.LANCZOS) for c in pptx_cues]
    dark_im = Image.new("RGB", (PREZI_W, PREZI_H), (10, 15, 28))
    n_zoom_frames = max(2, int(round(zoom_sec * fps)))

    for i, cue in enumerate(pptx_cues):
        t_start = float(cue["trigger_sec"])
        t_end = float(pptx_cues[i + 1]["trigger_sec"]) if i + 1 < len(pptx_cues) else total_dur
        seg_dur = max(0.5, t_end - t_start)
        z_dur = min(zoom_sec, seg_dur * 0.6)
        z_frames = max(2, int(round(z_dur * fps)))

        prev_im = dark_im if i == 0 else imgs[i - 1]
        cur_im = imgs[i]

        # 1. Render buttery 2.0-second Prezi zoom-in transition clip
        z_mp4 = seg_dir / f"seg_{i+1:02d}_zoom.mp4"
        proc = subprocess.Popen(
            [
                FFMPEG, "-y", "-v", "error",
                "-f", "rawvideo", "-vcodec", "rawvideo",
                "-s", f"{PREZI_W}x{PREZI_H}", "-pix_fmt", "rgb24", "-r", str(fps),
                "-i", "-",
                "-r", str(fps), "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "2200k", "-pix_fmt", "yuv420p",
                str(z_mp4),
            ],
            stdin=subprocess.PIPE,
        )
        for fi in range(z_frames):
            p = fi / max(1, z_frames - 1)
            # Smooth cubic ease-out
            u = 1.0 - (1.0 - p) ** 3
            # Outgoing slide dives forward (1.00 -> 1.14) while incoming slide zooms cleanly into focus (0.84 -> 1.00)
            out_f = _zoom_crop_pil(prev_im, 1.0 + 0.14 * u)
            in_f = _zoom_crop_pil(cur_im, 0.84 + 0.16 * u)
            blended = Image.blend(out_f, in_f, float(u))
            proc.stdin.write(blended.tobytes())
        proc.stdin.close()
        if proc.wait() != 0:
            raise RuntimeError(f"Prezi zoom clip {i+1} failed")
        concat_list.append(z_mp4)

        # 2. Clean static hold clip until next section cue fires
        hold_dur = max(0.0, seg_dur - (z_frames / fps))
        if hold_dur > 0.04:
            h_mp4 = seg_dir / f"seg_{i+1:02d}_hold.mp4"
            subprocess.check_call([
                FFMPEG, "-y", "-v", "error", "-loop", "1", "-t", f"{hold_dur:.3f}", "-i", str(cue["png"]),
                "-r", str(fps), "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1400k", "-pix_fmt", "yuv420p",
                str(h_mp4),
            ])
            concat_list.append(h_mp4)

    cfile = seg_dir / "prezi_concat.txt"
    cfile.write_text("\n".join(f"file '{p}'" for p in concat_list) + "\n", encoding="utf8")
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(cfile),
        "-c", "copy", str(out_mp4),
    ])
    print(f"[PREZI] Built {out_mp4.name} ({len(pptx_cues)} slides with {zoom_sec:.1f}s zoom-in transitions).", flush=True)


# ==============================================================================
# 8. FULL UNCUT V3 EPISODE PRODUCER
# ==============================================================================
def produce_v3_uncut_episode(
    audio_src: Path,
    show: dict,
    out_mp4: Path,
    work_dir: Path,
    force_deck: bool = False,
    prezi_left_window: bool = False,
    pptx_deck: Path | None = None,
):
    t_all = time.time()
    work_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    if pptx_deck is not None:
        prezi_left_window = True

    # 1. Broadcast-normalize UNCUT audio (-16 LUFS) + master with Season 1 Intro (8s) & Final-Chord Outro (10s)
    norm_wav = work_dir / "uncut_speech_norm.wav"
    if not norm_wav.exists():
        print(f"[AUDIO] Normalizing uncut source: {audio_src.name}...", flush=True)
        speech_arr = normalize_to_wav(audio_src, norm_wav, sr=44100)
    else:
        speech_arr = read_wav_f32(norm_wav)
    speech_dur = len(speech_arr) / 44100.0

    theme_wav = THEME_S1_WAV if show.get("season", 1) == 1 else THEME_S2_WAV
    mixed_arr, time_offset = build_uncut_broadcast_mix(speech_arr, theme_wav, sr=44100, intro_lead_sec=8.0, outro_tail_sec=10.0)
    total_dur = len(mixed_arr) / 44100.0
    master_wav = work_dir / "master_broadcast_mix.wav"
    write_wav_f32(master_wav, mixed_arr, sr=44100)
    print(f"[AUDIO] Mastered uncut broadcast: speech={speech_dur/60:.2f}m, total={total_dur/60:.2f}m (+{time_offset:.0f}s intro, +10s outro)", flush=True)

    # 2. Exact word-level Whisper transcription (cached)
    tx_cache = work_dir / "whisper_words_exact.json"
    tx = transcribe_words_exact(audio_src, tx_cache)

    # 3. Fine-grained 13-MFCC vocal-tract diarization (Marcus=0, Elena=1)
    turns, labeled_words = diarize_words_and_turns(speech_arr, 44100, tx.get("segments") or [], tx.get("words") or [])

    # 4. Curate intelligent V3 slide deck (cached)
    deck_cache = work_dir / "v3_intelligent_deck.json"
    slides = curate_intelligent_deck_v3(show, tx, deck_cache, force=force_deck)

    # 5. Pre-render Title Card + slide PNGs in headless Chrome (single quiet worker so Chrome doesn't jump!)
    slides_dir = work_dir / ("v3_prezi_slides" if prezi_left_window else "v3_slides")
    if force_deck and slides_dir.exists():
        shutil.rmtree(slides_dir, ignore_errors=True)
    slides_dir.mkdir(parents=True, exist_ok=True)
    title_png = slides_dir / "title_top_v3.png"
    render_v3_title_top_png(show, title_png)

    concat_lines = []
    title_hold = time_offset + 8.0
    concat_lines.append(f"file '{title_png}'")
    concat_lines.append(f"duration {title_hold:.3f}")
    cursor = title_hold
    last_png = title_png

    if prezi_left_window:
        print(f"[SLIDES] Rendering {len(slides)} Prezi-window slides (open left viewport + live right museum exhibit)...", flush=True)
        for si, sl in enumerate(slides):
            png = render_v3_prezi_window_slide_chrome(show, sl, slides_dir, si)
            t_start = float(sl["start_sec"]) + time_offset
            t_end = min(total_dur, float(sl["end_sec"]) + time_offset)
            if t_end <= cursor + 0.15:
                continue
            d_span = max(0.25, t_end - max(cursor, t_start))
            concat_lines.append(f"file '{png}'")
            concat_lines.append(f"duration {d_span:.3f}")
            cursor = max(cursor, t_start) + d_span
            last_png = png
    else:
        print(f"[SLIDES] Rendering {len(slides)} slides x 4 Cerulean illumination states in Chrome...", flush=True)
        slide_states = [(sl, render_v3_slide_states_chrome(show, sl, slides_dir, si)) for si, sl in enumerate(slides)]
        for sl, pngs in slide_states:
            buls = sl.get("bullets") or []
            sl_end_loc = min(total_dur, float(sl["end_sec"]) + time_offset)
            for bi, png in enumerate(pngs):
                t_start = float(buls[bi]["t_sec"]) + time_offset
                t_end = (float(buls[bi + 1]["t_sec"]) + time_offset) if bi + 1 < len(buls) else sl_end_loc
                t_end = min(total_dur, t_end)
                if t_end <= cursor + 0.15:
                    continue
                d_span = max(0.25, t_end - max(cursor, t_start))
                concat_lines.append(f"file '{png}'")
                concat_lines.append(f"duration {d_span:.3f}")
                cursor = max(cursor, t_start) + d_span
                last_png = png

    if cursor < total_dur - 0.1:
        concat_lines.append(f"file '{last_png}'")
        concat_lines.append(f"duration {total_dur - cursor:.3f}")
    concat_lines.append(f"file '{last_png}'")
    top_concat = work_dir / "top_slides_v3.txt"
    top_concat.write_text("\n".join(concat_lines) + "\n", encoding="utf8")

    # 6. Render 4 website hover rim-light host bar templates + live Season-1 moving sound-meter bar video
    tpl_dir = work_dir / "v3_host_templates"
    tpl_dir.mkdir(parents=True, exist_ok=True)
    bar_mp4 = work_dir / "lower_console_bar_v3.mp4"
    if not (bar_mp4.exists() and bar_mp4.stat().st_size > 1_000_000 and abs(probe_duration(bar_mp4) - total_dur) < 2.0):
        templates = render_v3_host_bar_templates(tpl_dir)
        render_v3_lower_bar_video(mixed_arr, 44100, turns, time_offset, speech_dur, templates, bar_mp4, fps=12)
    else:
        print(f"[BAR] Reusing cached lower console bar ({bar_mp4.name}).", flush=True)

    # 7. Build per-host pixel-locked ASS subtitles underneath each talking head
    sub_ass = work_dir / "per_host_subtitles_v3.ass"
    build_per_host_ass(labeled_words, time_offset, sub_ass, total_dur)
    ass_esc = str(sub_ass).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")

    # 7B. Optional automated PPTX -> 1098x594 Prezi zoom-in left-window track!
    prezi_mp4 = None
    if pptx_deck is not None:
        pptx_png_dir = work_dir / "pptx_slides_1098x594"
        pptx_slides = export_pptx_to_pngs_1098x594(pptx_deck, pptx_png_dir)
        cues_cache = work_dir / f"pptx_cues_{pptx_deck.stem}.json"
        pptx_cues = sync_pptx_slides_to_whisper(
            pptx_slides, tx, slides, time_offset, total_dur, cues_cache, force=force_deck
        )
        prezi_mp4 = work_dir / "prezi_left_track_1098x594.mp4"
        build_prezi_zoom_track_mp4(pptx_cues, title_hold, total_dur, prezi_mp4, work_dir, zoom_sec=2.0, fps=24)

    # 8. Final single-pass Apple Silicon VideoToolbox 1080p composite!
    print(f"[RENDER] Compositing final 1080p V3 broadcast -> {out_mp4}...", flush=True)
    if prezi_mp4 is not None:
        fc = (
            f"[0:v]fps=24,format=yuv420p[top_bg];"
            f"[3:v]fps=24,format=yuv420p[prezi];"
            f"[top_bg][prezi]overlay=48:82:enable='gte(t,{title_hold:.3f})':shortest=1[top];"
            f"[1:v]fps=24,format=yuv420p[bar];"
            f"[top][bar]vstack=inputs=2,ass='{ass_esc}',format=yuv420p[v]"
        )
        cmd = [
            FFMPEG, "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(top_concat),
            "-i", str(bar_mp4),
            "-i", str(master_wav),
            "-i", str(prezi_mp4),
            "-filter_complex", fc,
            "-map", "[v]", "-map", "2:a",
            "-t", f"{total_dur:.3f}",
            "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1850k", "-pix_fmt", "yuv420p",
            "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
            "-movflags", "+faststart",
            "-shortest",
            str(out_mp4),
        ]
    else:
        fc = (
            f"[0:v]fps=24,format=yuv420p[top];"
            f"[1:v]fps=24,format=yuv420p[bar];"
            f"[top][bar]vstack=inputs=2,ass='{ass_esc}',format=yuv420p[v]"
        )
        cmd = [
            FFMPEG, "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(top_concat),
            "-i", str(bar_mp4),
            "-i", str(master_wav),
            "-filter_complex", fc,
            "-map", "[v]", "-map", "2:a",
            "-t", f"{total_dur:.3f}",
            "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1850k", "-pix_fmt", "yuv420p",
            "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
            "-movflags", "+faststart",
            "-shortest",
            str(out_mp4),
        ]
    subprocess.check_call(cmd)
    mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"[DONE] {out_mp4.name}: {total_dur/60:.2f}m | {mb:.1f} MB | elapsed {time.time() - t_all:.1f}s", flush=True)


def main():
    ap = argparse.ArgumentParser(description="Panel Profits Broadcast Visual Engine V3 (Uncut Four-Color Edition)")
    ap.add_argument("--audio", required=True, help="Path to uncut episode .m4a/.wav audio")
    ap.add_argument("--out", required=True, help="Output 1080p .mp4 path")
    ap.add_argument("--work", required=True, help="Working directory for caches/intermediates")
    ap.add_argument("--code", default="S1 · EP 04")
    ap.add_argument("--badge", default="SEASON 1 · EPISODE 4 · CHAPTER 1 (PART 2)")
    ap.add_argument("--kicker", default="BOOK ONE · CHAPTER 1: THE ROOM TEST (METRICS 08–20)")
    ap.add_argument("--title", default="How Cheap Comics Become Fine Art")
    ap.add_argument("--subtitle", default="Why Ten-Cent Newsprint Belongs Beside Rembrandt — Survivorship Scarcity, Provenance, the 1990s Crash & Four Worked Dossiers")
    ap.add_argument("--top-right", default="CHAPTER 1 · THE ROOM TEST")
    ap.add_argument("--book-credit", default="Panel Profits: The Architecture of Sequential Art Equities")
    ap.add_argument("--season", type=int, default=1)
    ap.add_argument("--force-deck", action="store_true")
    ap.add_argument("--prezi-left-window", action="store_true", help="Leave top-left viewport open (dark framed) for Prezi overlay while right museum exhibits run automatically")
    ap.add_argument("--pptx-deck", default=None, help="Path to .pptx deck to export to 1098x594 PNGs and render inside Top-Left Window (x=48, y=82) with smooth 2s Prezi zoom-in transitions")
    args = ap.parse_args()

    show = {
        "code": args.code,
        "badge": args.badge,
        "kicker": args.kicker,
        "title": args.title,
        "subtitle": args.subtitle,
        "top_right": args.top_right,
        "book_credit": args.book_credit,
        "season": args.season,
    }
    produce_v3_uncut_episode(
        Path(args.audio), show, Path(args.out), Path(args.work),
        force_deck=args.force_deck,
        prezi_left_window=args.prezi_left_window,
        pptx_deck=Path(args.pptx_deck) if args.pptx_deck else None,
    )


if __name__ == "__main__":
    main()
