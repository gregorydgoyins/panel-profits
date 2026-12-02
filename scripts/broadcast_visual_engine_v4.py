#!/usr/bin/env python3
"""
PANEL PROFITS & THE FOUR-COLOR VAULT — BROADCAST VISUAL ENGINE V4
Ping-Pong Visual/Text Stage + OCD-Grade Copy-Edited Subtitles + 100% Subtitle-Locked Rim-Lights

Key V4 Upgrades over V3:
  1. DYNAMIC PING-PONG LEFT/RIGHT TOP STAGE (NO STATIC FRAME):
       - Symmetric 900px Left + 900px Right gallery panels (TOP_H = 696px).
       - Every NEW TOPIC opens with a glowing Four-Color Topic Tab on the LEFT
         (Phase A: LEFT = New Topic Tab + Bullets 01->02 | RIGHT = Visual Exhibit #1).
       - Mid-topic smooth 0.65s cross-dissolve PING-PONG FLIP:
         (Phase B: LEFT = Visual Exhibit #2 | RIGHT = Section Text + Bullets 03->04).
       - Hosts continuously talk through 2 curated museum/comic/chart exhibits per topic
         (~36-44 distinct visual exhibits per 1-hour episode), zero dead static walls.
  2. OCD-GRADE BROADCAST SUBTITLES (100% PUNCTUATION, CAPITALIZATION & SPELLING):
       - Restores punctuated Whisper segments and runs a GPT-4o Broadcast Copy-Editor
         pass fixing every period, comma, question mark, apostrophe, sentence-start
         capitalization, and canonical proper noun (Goyins, Kirby, Siegel & Shuster,
         Kal-El, Übermensch, Ma'at, Krazy Kat, Whipped Peter, Barefoot Gen, Maus, etc.).
       - Sequence-aligns copy-edited words directly onto Whisper's exact word timestamps
         so the Warm Gold highlight stays dead-locked on the spoken beat.
  3. 100% SUBTITLE-LOCKED WEBSITE HOVER RIM-LIGHTS (SINGLE SOURCE OF TRUTH):
       - Rim-light glow states AND 24-bar sound meters are driven STRICTLY from the exact
         active subtitle_blocks[] timeline — mathematically impossible for a rim-light to
         jump the gun or glow while its subtitle box is empty!
       - Larger 162px face-cropped portraits (Marcus: Market Quant · Senior Desk Analyst /
         Medallion Renaissance · New York Office; Elena: Art Conservationist & Art Historian
         · Tenured Professor / Whitfield University).
"""
import argparse
import base64
import concurrent.futures
import difflib
import html as html_mod
import io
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
from PIL import Image

# Reuse proven audio, diarization, image-fetch & title-card primitives from V3
sys.path.insert(0, str(Path(__file__).resolve().parent))
import broadcast_visual_engine_v3 as v3

FFMPEG = v3.FFMPEG
CHROME = v3.CHROME
APP_ROOT = v3.APP_ROOT
CANON = v3.CANON
BRAND_DIR = v3.BRAND_DIR
COVERS_DIR = v3.COVERS_DIR
MEDIA_CACHE = v3.MEDIA_CACHE
THEME_S1_WAV = v3.THEME_S1_WAV
THEME_S2_WAV = v3.THEME_S2_WAV
OPENAI_KEY = v3.OPENAI_KEY

W, H = 1920, 1080
TOP_H = 696
BAR_H = H - TOP_H  # 384

CERULEAN = (56, 189, 248)
CRIMSON = (225, 73, 91)
GOLD = (244, 196, 78)
AMBER = (242, 148, 60)

# Extended canonical spelling fixes (in addition to GPT-4o broadcast copy-editor pass)
V4_SPELLING_FIXES = [
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)'s\b", re.I), "Goyins'"),
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)s'\b", re.I), "Goyins'"),
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)\b", re.I), "Goyins"),
    (re.compile(r"\bGregory\s+(D\.?|de)\s+Goyins\b", re.I), "Gregory D. Goyins"),
    (re.compile(r"\bWhitefield\b"), "Whitfield"),
    (re.compile(r"\bRostova\b"), "Rostovo"),
    (re.compile(r"\bCrazy\s+Cat\b", re.I), "Krazy Kat"),
    (re.compile(r"\bKal\s+El\b", re.I), "Kal-El"),
    (re.compile(r"\bUbermensch\b", re.I), "Übermensch"),
    (re.compile(r"\bSigel\b", re.I), "Siegel"),
    (re.compile(r"\bSchuster\b", re.I), "Shuster"),
    (re.compile(r"\bJim\s+Simmons\b", re.I), "Jim Simons"),
    (re.compile(r"\bMedallion\s+Ren+aissance\b", re.I), "Medallion Renaissance"),
    (re.compile(r"\bMaat\b"), "Ma'at"),
    (re.compile(r"\bBand\s+Desinee\b", re.I), "bande dessinée"),
]


def fix_v4_spelling(text: str) -> str:
    if not text:
        return text
    out = v3.fix_canon_spelling(text)
    for pat, repl in V4_SPELLING_FIXES:
        out = pat.sub(repl, out)
    return out


# ==============================================================================
# 1. OCD-GRADE BROADCAST COPY-EDITOR FOR SUBTITLES (100% PUNCTUATION & GRAMMAR)
# ==============================================================================
def _norm_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def _align_edited_words_to_timestamps(raw_words: list[dict], edited_text: str) -> list[dict]:
    """Map copy-edited, properly capitalized & punctuated words back onto exact Whisper word timestamps."""
    ed_tokens = [t for t in edited_text.strip().split() if t]
    if not ed_tokens:
        return []
    if not raw_words:
        return []

    raw_norms = [_norm_tok(w["word"]) for w in raw_words]
    ed_norms = [_norm_tok(t) for t in ed_tokens]
    sm = difflib.SequenceMatcher(None, raw_norms, ed_norms, autojunk=False)

    t_first = float(raw_words[0]["start"])
    t_last = max(t_first + 0.12, float(raw_words[-1]["end"]))
    spk = int(raw_words[0].get("spk", 0))

    aligned = [None] * len(ed_tokens)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                rw = raw_words[i1 + k]
                aligned[j1 + k] = {
                    "word": ed_tokens[j1 + k],
                    "start": float(rw["start"]),
                    "end": float(rw["end"]),
                    "spk": spk,
                }
        elif tag in ("replace", "insert") and j2 > j1:
            if i2 > i1:
                span_s = float(raw_words[i1]["start"])
                span_e = max(span_s + 0.08, float(raw_words[i2 - 1]["end"]))
            else:
                # Insert between raw_words[i1-1] and raw_words[i1]
                prev_e = float(raw_words[i1 - 1]["end"]) if i1 > 0 else t_first
                next_s = float(raw_words[i1]["start"]) if i1 < len(raw_words) else t_last
                span_s = prev_e
                span_e = max(span_s + 0.10, next_s)
            cnt = j2 - j1
            step = (span_e - span_s) / cnt
            for k in range(cnt):
                aligned[j1 + k] = {
                    "word": ed_tokens[j1 + k],
                    "start": round(span_s + k * step, 3),
                    "end": round(span_s + (k + 1) * step, 3),
                    "spk": spk,
                }

    out = [x for x in aligned if x is not None]
    # Guarantee strictly non-decreasing timestamps
    for idx in range(len(out)):
        if idx > 0 and out[idx]["start"] < out[idx - 1]["start"]:
            out[idx]["start"] = out[idx - 1]["start"]
        if out[idx]["end"] <= out[idx]["start"]:
            out[idx]["end"] = round(out[idx]["start"] + 0.06, 3)
    return out


def diarize_sentences_clean(raw_speech_arr: np.ndarray, sr: int, segments: list[dict], words: list[dict]) -> tuple[list[dict], list[dict]]:
    """Sentence-boundary-aware 13-MFCC + log-F0 vocal-tract diarization!
    Aligns Whisper's punctuated segments[] to words[] FIRST so sentences are NEVER split mid-word
    (no 'right | now' or '10. | Cent' speaker splits!), then classifies each complete sentence cleanly."""
    # 1. Re-attach Whisper's original segment punctuation/hyphens onto words[] cleanly
    seg_tokens = []
    for s in segments:
        txt = str(s.get("text", "")).strip()
        if not txt:
            continue
        for tok in txt.split():
            seg_tokens.append(tok)

    raw_norms = [_norm_tok(w["word"]) for w in words]
    seg_norms = [_norm_tok(t) for t in seg_tokens]
    sm = difflib.SequenceMatcher(None, raw_norms, seg_norms, autojunk=False)
    punct_words = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                w = dict(words[i1 + k])
                w["word"] = seg_tokens[j1 + k]
                punct_words.append(w)
        elif tag == "replace" and (i2 > i1) and (j2 > j1):
            span_s = float(words[i1]["start"])
            span_e = max(span_s + 0.08, float(words[i2 - 1]["end"]))
            cnt = j2 - j1
            step = (span_e - span_s) / cnt
            for k in range(cnt):
                punct_words.append({
                    "word": seg_tokens[j1 + k],
                    "start": round(span_s + k * step, 3),
                    "end": round(span_s + (k + 1) * step, 3),
                })
        elif tag == "delete":
            for k in range(i1, i2):
                punct_words.append(dict(words[k]))

    if not punct_words:
        punct_words = [dict(w) for w in words]

    # 2. Split ONLY on true sentence boundaries (. ? !) OR clear pauses (> 0.28s) — NEVER mid-phrase!
    sentences = []
    cur = []
    for wi, w in enumerate(punct_words):
        if cur:
            gap = float(w["start"]) - float(cur[-1]["end"])
            prev_end_sent = bool(re.search(r"[.?!][\"']?$", cur[-1]["word"]))
            if prev_end_sent or gap > 0.28:
                sentences.append(cur)
                cur = []
        cur.append(dict(w, _idx=wi))
    if cur:
        sentences.append(cur)

    # 3. Extract 13-MFCC + zero-padded linear-autocorrelation F0 per complete sentence
    mono = raw_speech_arr.mean(axis=1)
    step_ds = max(1, sr // 11025)
    x = mono[::step_ds].astype(np.float32)
    fs = sr // step_ds
    nfft, win_n, hop = 1024, 440, 220
    win = np.hanning(win_n).astype(np.float32)

    n_mels = 26
    f_lo, f_hi = 120.0, min(5000.0, fs / 2.0 - 100.0)
    m_pts = np.linspace(2595.0 * np.log10(1.0 + f_lo / 700.0), 2595.0 * np.log10(1.0 + f_hi / 700.0), n_mels + 2)
    hz_pts = 700.0 * (10.0 ** (m_pts / 2595.0) - 1.0)
    bins = np.floor((nfft + 1) * hz_pts / fs).astype(int)
    fb = np.zeros((n_mels, nfft // 2 + 1), dtype=np.float32)
    for m in range(1, n_mels + 1):
        b0, b1, b2 = bins[m - 1], bins[m], bins[m + 1]
        if b1 > b0:
            fb[m - 1, b0:b1] = (np.arange(b0, b1) - b0) / (b1 - b0)
        if b2 > b1:
            fb[m - 1, b1:b2] = (b2 - np.arange(b1, b2)) / (b2 - b1)
    dct_mat = np.cos(np.pi / n_mels * (np.arange(n_mels) + 0.5)[None, :] * np.arange(1, 14)[:, None]).astype(np.float32)
    min_lag, max_lag = fs // 300, fs // 68

    s_vecs, s_f0s, valid_si = [], [], []
    for si, sent in enumerate(sentences):
        i0 = max(0, int(float(sent[0]["start"]) * fs))
        i1 = min(len(x), int(float(sent[-1]["end"]) * fs))
        if i1 - i0 < win_n:
            continue
        feats, f0s = [], []
        for pos in range(i0, i1 - win_n + 1, hop):
            frame = x[pos:pos + win_n]
            if float(np.sqrt(np.mean(frame * frame))) < 240.0:
                continue
            f0_frame = frame - float(np.mean(frame))
            spec_w = np.abs(np.fft.rfft(f0_frame * win, n=nfft)) ** 2
            feats.append(dct_mat @ np.log(np.maximum(fb @ spec_w, 1e-8)))
            spec_lin = np.abs(np.fft.rfft(f0_frame, n=nfft)) ** 2
            ac = np.fft.irfft(spec_lin, n=nfft)[:max_lag + 1]
            if ac[0] > 1e-6:
                ac = ac / ac[0]
                sub = ac[min_lag:max_lag + 1]
                li = int(np.argmax(sub))
                if float(sub[li]) > 0.34:
                    f0s.append(fs / (min_lag + li))
        if feats:
            s_vecs.append(np.mean(feats, axis=0))
            s_f0s.append(float(np.median(f0s)) if f0s else 0.0)
            valid_si.append(si)

    X = np.array(s_vecs, dtype=np.float32)
    f0_arr = np.array(s_f0s, dtype=np.float32)
    voiced = f0_arr > 60.0
    med_g = float(np.median(f0_arr[voiced])) if np.any(voiced) else 135.0
    f0_filled = np.where(voiced, np.log(np.maximum(f0_arr, 60.0)), np.log(med_g))
    f0_z = (f0_filled - float(np.mean(f0_filled))) / (float(np.std(f0_filled)) + 1e-6)
    Xn = np.hstack([(X - X.mean(axis=0)) / (X.std(axis=0) + 1e-6), (f0_z * 2.6)[:, None]]).astype(np.float32)

    male_m = (f0_arr > 70.0) & (f0_arr < 126.0)
    fem_m = f0_arr > 158.0
    c0 = Xn[male_m].mean(axis=0) if np.any(male_m) else Xn[0]
    c1 = Xn[fem_m].mean(axis=0) if np.any(fem_m) else Xn[-1]
    for _ in range(24):
        d0 = np.sum((Xn - c0) ** 2, axis=1)
        d1 = np.sum((Xn - c1) ** 2, axis=1)
        lbl = (d1 < d0).astype(int)
        if np.any(lbl == 0):
            c0 = Xn[lbl == 0].mean(axis=0)
        if np.any(lbl == 1):
            c1 = Xn[lbl == 1].mean(axis=0)

    f0_c0 = f0_arr[(lbl == 0) & (f0_arr > 0)]
    f0_c1 = f0_arr[(lbl == 1) & (f0_arr > 0)]
    m0 = float(np.median(f0_c0)) if len(f0_c0) else 100.0
    m1 = float(np.median(f0_c1)) if len(f0_c1) else 180.0
    if m0 > m1:
        lbl = 1 - lbl
        m0, m1 = m1, m0

    print(f"[DIARIZE-SENT] Marcus F0={m0:.1f}Hz ({int(np.sum(lbl==0))} sents) | Elena F0={m1:.1f}Hz ({int(np.sum(lbl==1))} sents)", flush=True)

    s_spk = [-1] * len(sentences)
    for k, si in enumerate(valid_si):
        s_spk[si] = int(lbl[k])
    last_s = 0
    for si in range(len(sentences)):
        if s_spk[si] == -1:
            s_spk[si] = last_s
        else:
            last_s = s_spk[si]

    labeled_words = [dict(w, spk=0) for w in punct_words]
    turns = []
    for si, sent in enumerate(sentences):
        spk = s_spk[si]
        for w in sent:
            labeled_words[w["_idx"]]["spk"] = spk
        t0, t1 = float(sent[0]["start"]), float(sent[-1]["end"])
        if turns and turns[-1]["spk"] == spk and (t0 - turns[-1]["end"]) < 1.1:
            turns[-1]["end"] = t1
            turns[-1]["text"] += " " + " ".join(x["word"] for x in sent)
        else:
            turns.append({"start": t0, "end": t1, "spk": spk, "text": " ".join(x["word"] for x in sent)})
    print(f"[DIARIZE-SENT] Built {len(turns)} clean sentence-aligned turns ({len(labeled_words)} words).", flush=True)
    return turns, labeled_words


def copy_edit_turns_ocd(turns: list[dict], labeled_words: list[dict], cache_path: Path, force: bool = False) -> list[dict]:
    """Run GPT-4o Broadcast Copy-Editor over every speaker turn so subtitles have:
    - 100% accurate punctuation (periods, commas, question marks, em-dashes, apostrophes)
    - First word of every sentence properly capitalized
    - Clean grammar & exact canonical proper-noun spelling (Goyins, Kirby, Siegel & Shuster, etc.)
    while preserving exact Whisper word-level timing."""
    if cache_path.exists() and not force:
        return json.loads(cache_path.read_text(encoding="utf8"))

    # Partition labeled_words strictly by speaker turn index
    turn_words = [[] for _ in range(len(turns))]
    ti = 0
    for w in labeled_words:
        wt = float(w["start"])
        while ti + 1 < len(turns) and wt >= float(turns[ti + 1]["start"]) - 0.02:
            ti += 1
        turn_words[ti].append(w)

    # Batch turns (~28 turns per GPT-4o call) for fast, accurate copy-editing
    BATCH = 28
    edited_texts = {}
    batches = [(b0, min(len(turns), b0 + BATCH)) for b0 in range(0, len(turns), BATCH)]

    def _edit_batch(b0: int, b1: int) -> dict[int, str]:
        payload = []
        for idx in range(b0, b1):
            spk_lbl = "MARCUS" if turns[idx]["spk"] == 0 else "ELENA"
            raw_t = " ".join(w["word"] for w in turn_words[idx]).strip()
            if raw_t:
                payload.append({"id": idx, "speaker": spk_lbl, "text": raw_t})
        if not payload:
            return {}
        prompt = (
            "You are the Lead Broadcast Subtitle Copy-Editor for 'The Four-Color Vault' podcast.\n"
            "Clean up the Whisper-transcribed spoken lines below for on-screen closed captions.\n"
            "STRICT RULES:\n"
            "1. Keep the EXACT words spoken (same wording and approximate word count so timestamps stay synced!). DO NOT summarize or rewrite ideas.\n"
            "2. Add 100% proper punctuation: periods, commas, question marks, exclamation marks, em-dashes, quotation marks, and apostrophes (don't, it's, Kirby's).\n"
            "3. Capitalize the first word of EVERY sentence and all proper nouns.\n"
            "4. Fix Whisper misspellings and proper nouns strictly:\n"
            "   - Author: Gregory D. Goyins / Mr. Goyins / Goyins (NEVER Goyens/Goins/Goines/Gregory de)\n"
            "   - Hosts: Marcus Vance (Medallion Renaissance), Dr. Elena Rostovo (Whitfield University)\n"
            "   - Names/Works: Jim Simons, Jerry Siegel, Joe Shuster, Jack Kirby, Steve Ditko, Bill Finger, Stan Lee, "
            "Kal-El, Übermensch, Ma'at, Gaia, Cronus, Action Comics #1, Captain America #1, Fantastic Four #1, "
            "Amazing Fantasy #15, Watchmen, All-Star Superman, Red Son, Calvin Ellis, Miles Morales, Amadeus Cho, "
            "Frank Miller, The Dark Knight Returns, Whipped Peter, Barefoot Gen, Keiji Nakazawa, Maus, Art Spiegelman, "
            "Krazy Kat, George Herriman, Winsor McCay, Little Nemo, Bill Blackbeard, Matt Baker, Lily Renée, Jackie Ormes, "
            "Caravaggio, Vermeer, Rembrandt, Toulouse-Lautrec, Manet, Olympia, Rothko, Frida Kahlo, Artemisia Gentileschi, "
            "Walter Benjamin, George Akerlof, Phil Seuling, CGC, CBCS, BDAI, CE70, bande dessinée, Panel Profits, The Comic Book Stock Exchange.\n"
            "5. Remove only obvious duplicate word stutters (e.g. 'the the' -> 'the').\n"
            "Return ONLY valid JSON: {\"lines\": [{\"id\": 0, \"text\": \"Cleaned sentence.\"}]}\n\n"
            + json.dumps(payload, ensure_ascii=False)
        )
        body = json.dumps({
            "model": "gpt-4o-mini",
            "temperature": 0.05,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": "You are a meticulous broadcast subtitle copy-editor returning strict JSON."},
                {"role": "user", "content": prompt},
            ],
        }).encode("utf8")
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=body,
            method="POST",
            headers={"Authorization": f"Bearer {OPENAI_KEY}", "Content-Type": "application/json"},
        )
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    raw = json.loads(resp.read().decode("utf8"))
                items = json.loads(raw["choices"][0]["message"]["content"]).get("lines") or []
                return {int(it["id"]): fix_v4_spelling(str(it["text"]).strip()) for it in items if "id" in it}
            except Exception:
                if attempt == 3:
                    return {p["id"]: fix_v4_spelling(p["text"]) for p in payload}
                time.sleep(2 * (attempt + 1))

    print(f"[COPYEDIT] OCD-polishing punctuation, grammar & proper nouns across {len(turns)} turns ({len(batches)} batches)...", flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(_edit_batch, b0, b1) for b0, b1 in batches]
        for f in futs:
            edited_texts.update(f.result())

    # Re-align edited words onto Whisper timestamps & enforce sentence-initial caps
    polished_words = []
    for idx, rws in enumerate(turn_words):
        if not rws:
            continue
        ed = edited_texts.get(idx) or fix_v4_spelling(" ".join(w["word"] for w in rws))
        ed = ed.strip()
        if ed and ed[0].islower():
            ed = ed[0].upper() + ed[1:]
        if ed and ed[-1] not in ".?!\"'—":
            ed += "."
        # Re-align edited words onto Whisper timestamps WITHOUT dropping words or breaking hyphens
        aligned = _align_edited_words_to_timestamps(rws, ed)
        polished_words.extend(aligned)

    cache_path.write_text(json.dumps(polished_words, indent=1, ensure_ascii=False), encoding="utf8")
    print(f"[COPYEDIT] Done: {len(polished_words)} polished, punctuated, timestamp-aligned words.", flush=True)
    return polished_words


# ==============================================================================
# 2. SINGLE SOURCE OF TRUTH: SUBTITLE BLOCKS DRIVE BOTH ASS & RIM-LIGHT STATES!
# ==============================================================================
def build_unified_subtitle_blocks(polished_words: list[dict], time_offset: float, max_dur: float) -> list[dict]:
    """Build ONE canonical list of spacious 3-line stationary subtitle blocks (<= 118 chars, <= 21 words)
    so FULL sentences fit comfortably inside Marcus's & Elena's caption boxes without missing words or rushing!
    BOTH the ASS subtitles AND the rim-light glow + 24-bar sound meters are driven strictly from these blocks."""
    raw_blocks = []
    cur = []
    cur_len = 0
    for w in polished_words:
        wt = str(w.get("word", "")).strip()
        if not wt:
            continue
        spk = int(w.get("spk", 0))
        t0 = float(w["start"]) + time_offset
        t1 = max(t0 + 0.07, float(w["end"]) + time_offset)
        if t0 >= max_dur:
            break
        if cur:
            same_spk = (spk == cur[0]["spk"])
            gap = t0 - cur[-1]["t1"]
            prev_end_sent = bool(re.search(r"[.?!][\"']?$", cur[-1]["w"]))
            if (
                (not same_spk)
                or (cur_len + len(wt) + 1 > 118)
                or len(cur) >= 21
                or gap > 0.90
                or (prev_end_sent and cur_len >= 58)
            ):
                raw_blocks.append(cur)
                cur, cur_len = [], 0
        cur.append({"w": wt, "t0": t0, "t1": min(max_dur, t1), "spk": spk})
        cur_len += len(wt) + 1
    if cur:
        raw_blocks.append(cur)

    blocks = []
    for bi, blk in enumerate(raw_blocks):
        spk = blk[0]["spk"]
        t_start = max(0.0, blk[0]["t0"] - 0.04)
        t_word_end = blk[-1]["t1"]
        next_same_t = max_dur
        for bj in range(bi + 1, len(raw_blocks)):
            if raw_blocks[bj][0]["spk"] == spk:
                next_same_t = raw_blocks[bj][0]["t0"]
                break
        disp_end = min(next_same_t - 0.02, t_word_end + 0.45, max_dur)
        if disp_end <= t_start + 0.05:
            disp_end = min(next_same_t, t_start + 0.10, max_dur)
        blocks.append({
            "spk": spk,
            "t_start": round(t_start, 3),
            "t_end": round(disp_end, 3),
            "t_speech_end": round(t_word_end, 3),
            "words": blk,
        })
    return blocks


def write_v4_per_host_ass(blocks: list[dict], out_ass: Path):
    """Write strictly non-overlapping 3-line spacious pixel-locked ASS subtitles from unified subtitle_blocks[]."""
    # Fontsize 28px fits up to 3 clean spacious lines (~44 chars/line) cleanly inside the 128px caption well!
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
ScaledBorderAndShadow: yes
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: MarcusSub,Helvetica Neue,28,&H00DCE4F0,&H004EC4F4,&H00060B15,&H80000000,0,0,0,0,100,100,0.3,0,1,1.5,0.7,7,88,1010,926,1
Style: ElenaSub,Helvetica Neue,28,&H00DCE4F0,&H004EC4F4,&H00060B15,&H80000000,0,0,0,0,100,100,0.3,0,1,1.5,0.7,7,1018,80,926,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    COL_UNLIT = r"{\c&H009EB0C6&\3c&H00060B15&}"
    COL_LIGHT = r"{\c&H004EC4F4&\3c&H00183D58&}"
    COL_DONE = r"{\c&H00FFFFFF&\3c&H00060B15&}"

    by_layer = {0: [], 1: []}
    for blk_obj in blocks:
        spk = blk_obj["spk"]
        style = "MarcusSub" if spk == 0 else "ElenaSub"
        blk = blk_obj["words"]
        b_start = blk_obj["t_start"]
        b_end = blk_obj["t_end"]

        # Stationary up-to-3-line wrap (<= 43 chars per line) so word coordinates NEVER shift!
        break_after = set()
        line_len = 0
        lines_made = 1
        for idx, x in enumerate(blk):
            wlen = len(x["w"]) + (1 if line_len > 0 else 0)
            if line_len > 0 and line_len + wlen > 43 and lines_made < 3:
                break_after.add(idx - 1)
                line_len = len(x["w"])
                lines_made += 1
            else:
                line_len += wlen

        for wi, wobj in enumerate(blk):
            ev_s = b_start if wi == 0 else wobj["t0"]
            ev_e = min(b_end, blk[wi + 1]["t0"]) if wi + 1 < len(blk) else b_end
            if ev_e <= ev_s + 0.01:
                ev_e = min(b_end, ev_s + 0.04)
            pieces = []
            for j, x in enumerate(blk):
                esc = v3._ass_esc(x["w"])
                tok = (COL_DONE if j < wi else (COL_LIGHT if j == wi else COL_UNLIT)) + esc
                if j > 0:
                    pieces.append((r"\N" if (j - 1) in break_after else " ") + tok)
                else:
                    pieces.append(tok)
            by_layer[spk].append([spk, style, ev_s, ev_e, "".join(pieces)])

    final_lines = []
    for lyr in (0, 1):
        arr = sorted(by_layer[lyr], key=lambda x: x[2])
        for idx in range(len(arr)):
            s0, e0 = arr[idx][2], arr[idx][3]
            if idx + 1 < len(arr) and e0 > arr[idx + 1][2]:
                e0 = arr[idx + 1][2]
            if e0 - s0 < 0.01:
                continue
            final_lines.append(f"Dialogue: {lyr},{v3._ass_ts(s0)},{v3._ass_ts(e0)},{arr[idx][1]},,0,0,0,,{arr[idx][4]}")

    out_ass.write_text(header + "\n".join(final_lines) + "\n", encoding="utf8")
    print(f"[SUBS] Wrote {len(final_lines)} spacious 3-line OCD copy-edited ASS events ({len(blocks)} blocks).", flush=True)


def render_v4_subtitle_locked_lower_bar(
    mixed_arr: np.ndarray,
    sr: int,
    blocks: list[dict],
    time_offset: float,
    speech_dur: float,
    templates: dict[int, Image.Image],
    out_mp4: Path,
    fps: int = 12,
):
    """Render lower host console where rim-lights AND 24-bar sound meters are 100% LOCKED
    to the exact active subtitle_blocks[] on screen — zero premature glows, zero empty glowing boxes!"""
    n_bars = 24
    mono = mixed_arr.mean(axis=1)
    hop = sr // fps
    n_frames = max(1, int(math.ceil(len(mono) / hop)))
    nfft = 2048
    win = np.hanning(nfft).astype(np.float32)

    freqs = np.fft.rfftfreq(nfft, d=1.0 / sr)
    edges = np.geomspace(95.0, 5200.0, n_bars + 1)
    band_slices = []
    for b in range(n_bars):
        idx = np.where((freqs >= edges[b]) & (freqs < edges[b + 1]))[0]
        if len(idx) == 0:
            idx = np.array([int(np.argmin(np.abs(freqs - edges[b])))])
        band_slices.append(idx)

    raw_bands = np.zeros((n_frames, n_bars), dtype=np.float32)
    for fi in range(n_frames):
        s0 = fi * hop
        seg = mono[s0:s0 + nfft]
        if len(seg) < nfft:
            seg = np.pad(seg, (0, nfft - len(seg)))
        mag = np.abs(np.fft.rfft(seg * win))
        for b, sl in enumerate(band_slices):
            raw_bands[fi, b] = float(np.mean(mag[sl]))

    p96 = np.maximum(np.percentile(raw_bands, 97, axis=0), 1200.0)
    floor = np.percentile(raw_bands, 12, axis=0) + 120.0
    norm_bands = np.clip((raw_bands - floor) / np.maximum(1.0, p96 - floor), 0.0, 1.0) ** 0.58

    smooth_bands = np.zeros_like(norm_bands)
    cur = np.zeros(n_bars, dtype=np.float32)
    for fi in range(n_frames):
        tgt = norm_bands[fi]
        cur = np.where(tgt > cur, 0.72 * tgt + 0.28 * cur, 0.36 * tgt + 0.64 * cur)
        smooth_bands[fi] = cur

    # STRICT SUBTITLE-LOCKED RIM-LIGHT FLAGS:
    # A host's rim-light glows IFF their subtitle block is actively visible on screen (or intro/outro music)!
    m_on = np.zeros(n_frames, dtype=bool)
    e_on = np.zeros(n_frames, dtype=bool)
    m_talk = np.zeros(n_frames, dtype=bool)
    e_talk = np.zeros(n_frames, dtype=bool)

    intro_end_f = min(n_frames, int(time_offset * fps))
    outro_start_f = min(n_frames, int((time_offset + speech_dur) * fps))
    m_on[:intro_end_f] = True
    e_on[:intro_end_f] = True
    m_on[outro_start_f:] = True
    e_on[outro_start_f:] = True

    for blk in blocks:
        f0 = max(intro_end_f, int(math.floor(blk["t_start"] * fps)))
        f1 = min(outro_start_f, int(math.ceil(blk["t_end"] * fps)))
        fs1 = min(outro_start_f, int(math.ceil(blk["t_speech_end"] * fps)))
        if blk["spk"] == 0:
            m_on[f0:f1] = True
            m_talk[f0:fs1] = True
        else:
            e_on[f0:f1] = True
            e_talk[f0:fs1] = True

    states = np.full(n_frames, 3, dtype=np.int32)
    states[m_on & (~e_on)] = 0
    states[e_on & (~m_on)] = 1
    states[m_on & e_on] = 2

    # Meter bars bounce strictly when that speaker is actually vocalizing (or intro/outro music)!
    m_bars = np.zeros_like(smooth_bands)
    e_bars = np.zeros_like(smooth_bands)
    for fi in range(n_frames):
        if fi < intro_end_f or fi >= outro_start_f:
            m_bars[fi] = smooth_bands[fi] * 0.72
            e_bars[fi] = smooth_bands[fi] * 0.72
        else:
            if m_talk[fi]:
                m_bars[fi] = smooth_bands[fi]
            if e_talk[fi]:
                e_bars[fi] = smooth_bands[fi]

    M_X0, E_X0 = 258, 1006
    METER_W = 656
    Y_BOT = 179
    MAX_H = 31
    SLOT_W = METER_W / n_bars
    BAR_W = max(14, int(SLOT_W - 7))

    tpl_np = {k: np.ascontiguousarray(np.array(v, dtype=np.uint8)) for k, v in templates.items()}
    col_gold = np.array(GOLD, dtype=np.uint8)
    col_amber = np.array(AMBER, dtype=np.uint8)
    col_crim = np.array(CRIMSON, dtype=np.uint8)
    col_cer = np.array(CERULEAN, dtype=np.uint8)
    col_m_base = np.array((32, 48, 74), dtype=np.uint8)
    col_e_base = np.array((46, 36, 54), dtype=np.uint8)
    m_xs = [int(M_X0 + b * SLOT_W) for b in range(n_bars)]
    e_xs = [int(E_X0 + b * SLOT_W) for b in range(n_bars)]
    w_t1, w_t2 = W // 3, (2 * W) // 3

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
    print(f"[BAR] Rendering {n_frames} 100% subtitle-locked console frames...", flush=True)
    t_s = time.time()
    for fi in range(n_frames):
        buf = tpl_np[int(states[fi])].copy()
        mv, ev = m_bars[fi], e_bars[fi]
        for b in range(n_bars):
            bx = m_xs[b]
            buf[Y_BOT - 3:Y_BOT, bx:bx + BAR_W] = col_m_base
            h_px = int(round(float(mv[b]) * MAX_H))
            if h_px > 2:
                buf[Y_BOT - h_px:Y_BOT, bx:bx + BAR_W] = col_gold if h_px < 19 else (col_amber if h_px < 25 else col_crim)
            bx2 = e_xs[b]
            buf[Y_BOT - 3:Y_BOT, bx2:bx2 + BAR_W] = col_e_base
            h_px2 = int(round(float(ev[b]) * MAX_H))
            if h_px2 > 2:
                buf[Y_BOT - h_px2:Y_BOT, bx2:bx2 + BAR_W] = col_gold if h_px2 < 19 else (col_amber if h_px2 < 25 else col_crim)
        pw = int(W * (fi / max(1, n_frames - 1)))
        if pw > 0:
            buf[BAR_H - 7:BAR_H, 0:min(pw, w_t1)] = col_cer
            if pw > w_t1:
                buf[BAR_H - 7:BAR_H, w_t1:min(pw, w_t2)] = col_crim
            if pw > w_t2:
                buf[BAR_H - 7:BAR_H, w_t2:pw] = col_gold
        proc.stdin.write(buf.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("V4 lower-bar render failed")
    print(f"[BAR] Subtitle-locked console bar rendered in {time.time() - t_s:.1f}s.", flush=True)


# ==============================================================================
# 3. DYNAMIC PING-PONG CURATOR (2 DISTINCT VISUAL EXHIBITS PER TOPIC!)
# ==============================================================================
def curate_pingpong_topics_v4(show: dict, tx: dict, cache_path: Path, force: bool = False) -> list[dict]:
    """Curate ~18-20 rich Topics across a 1-hour episode.
    EVERY Topic has:
      - 4 chronological bullets (BP 01-02 in Phase A; BP 03-04 in Phase B)
      - exhibit_1 (shown on RIGHT during Phase A while New Topic Tab lights up on LEFT)
      - exhibit_2 (shown on LEFT during Phase B while Deep-Dive Text fades in on RIGHT!)
    Total: ~36-40 distinct curated visual exhibits with rhythmic left/right ping-pong motion!"""
    if cache_path.exists() and not force:
        return json.loads(cache_path.read_text(encoding="utf8"))

    dur = float(tx["duration_sec"])
    segs = tx.get("segments") or []
    avail_covers = v3.list_available_covers()

    t1, t2 = dur / 3.0, 2.0 * dur / 3.0
    thirds = [
        ("PART 1 OF 3", 12.0, t1, [s for s in segs if s["start"] < t1 + 5.0]),
        ("PART 2 OF 3", t1, t2, [s for s in segs if t1 - 5.0 <= s["start"] < t2 + 5.0]),
        ("PART 3 OF 3", t2, dur, [s for s in segs if s["start"] >= t2 - 5.0]),
    ]

    all_topics = []
    for h_label, t_lo, t_hi, h_segs in thirds:
        span_h = t_hi - t_lo
        n_topics = max(5, min(8, int(round(span_h / 165.0))))
        tx_blob = "\n".join(f"[{s['start']:.1f}s] {s['text']}" for s in h_segs)
        if len(tx_blob) > 36000:
            tx_blob = tx_blob[:36000]

        prompt = f"""You are the Broadcast Visual Director for "The Four-Color Vault" (V4 Ping-Pong Stage), hosted by Marcus Vance (Market Quant) and Dr. Elena Rostovo (Art Historian & Conservationist).

EPISODE: {show['code']} — {show['title']} ({h_label}: {t_lo:.1f}s to {t_hi:.1f}s)
DESIGN EXACTLY {n_topics} RICH TOPICS covering continuously from {t_lo:.1f}s to {t_hi:.1f}s with ZERO gaps.

EACH TOPIC HAS TWO PING-PONG PHASES:
- PHASE A (Bullets 01 & 02): Left panel opens with the NEW TOPIC TAB + Bullets 01-02; Right panel displays `exhibit_1`.
- PHASE B (Bullets 03 & 04): Smooth cross-dissolve PING-PONG FLIP — Left panel now displays `exhibit_2` (a DIFFERENT visual directly tied to Bullets 03-04!), while Right panel displays Section Deep-Dive Text + Bullets 03-04!

STRICT VISUAL EXHIBIT RULES:
- At least 80% of all exhibits (`exhibit_1` AND `exhibit_2`) MUST be real images ("archival_photo" or "comic_cover")!
- `exhibit_1` and `exhibit_2` inside the same topic MUST BE DIFFERENT visuals (e.g., Exhibit 1 = fine-art painting / historical photo, Exhibit 2 = comic cover / second artwork / quantitative chart)!
- "archival_photo": Provide 2-3 exact English Wikipedia article titles in `wiki_articles` (artwork/person/event discussed at that timestamp — e.g., "Great Sphinx of Giza", "The Night Watch", "Jim Simons", "Jerry Siegel", "Joe Shuster", "Attack on Pearl Harbor", "Jack Kirby", "Gordon (slave)", "Andy Warhol", "Roy Lichtenstein", "Walter Benjamin", "Fredric Wertham", "Comics Code Authority", "Maus", "Barefoot Gen", "Caravaggio", "Olympia (Manet)", "Girl with a Pearl Earring", "Salvator Mundi (Leonardo)", "Mona Lisa", "Guernica (Picasso)", "New York Stock Exchange") PLUS fallback `hero_value`/`hero_label`/`rows`.
- "comic_cover": Pick ONLY from these exact local verified cover filenames when relevant: {", ".join(avail_covers)}.
- "data_chart" or "formula_exhibit": Use when numbers, survival rates (0.1% vs 2%), multiples ($15M vs Warhol/Lichtenstein), or Equations 0.1 / 0.2 are being taught!
- Canonical spelling ALWAYS: Gregory D. Goyins / Mr. Goyins / Goyins, Kal-El, Übermensch, Krazy Kat, Ma'at, Panel Profits, The Comic Book Stock Exchange.

Return ONLY valid JSON: {{"topics": [ ... ]}}
Topic schema:
{{
  "start_sec": {t_lo:.1f},
  "end_sec": {min(t_hi, t_lo + 165.0):.1f},
  "topic_tab": "SHORT TAB NAME (2-3 WORDS)",
  "kicker": "SECTION KICKER (ALL CAPS)",
  "headline": "Sharp Topic Headline (max 50 chars)",
  "bullets": [
    {{"tag": "OPEN", "text": "Crisp 1-line point (max 82 chars).", "t_sec": {t_lo:.1f}}},
    {{"tag": "CONTEXT", "text": "Crisp 1-line point (max 82 chars).", "t_sec": {t_lo + 38.0:.1f}}},
    {{"tag": "TURN", "text": "Crisp 1-line point (max 82 chars).", "t_sec": {t_lo + 82.0:.1f}}},
    {{"tag": "VERDICT", "text": "Crisp 1-line point (max 82 chars).", "t_sec": {t_lo + 124.0:.1f}}}
  ],
  "exhibit_1": {{
    "visual_type": "archival_photo | comic_cover | data_chart | formula_exhibit | key_stat_panel",
    "visual_caption": "One crisp explanatory sentence (max 135 chars).",
    "wiki_articles": [], "cover_file": "",
    "chart_title": "", "bars": [],
    "formula_label": "", "formula_main": "", "vars": [],
    "hero_value": "", "hero_label": "", "rows": []
  }},
  "exhibit_2": {{
    "visual_type": "comic_cover | archival_photo | data_chart | formula_exhibit | key_stat_panel",
    "visual_caption": "One crisp explanatory sentence (max 135 chars).",
    "wiki_articles": [], "cover_file": "",
    "chart_title": "", "bars": [],
    "formula_label": "", "formula_main": "", "vars": [],
    "hero_value": "", "hero_label": "", "rows": []
  }}
}}

TRANSCRIPT ({h_label}):
{tx_blob}
"""
        body = json.dumps({
            "model": "gpt-4o",
            "temperature": 0.25,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": "You design museum-grade alternating ping-pong broadcast visuals in strict JSON."},
                {"role": "user", "content": prompt},
            ],
        }).encode("utf8")
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=body,
            method="POST",
            headers={"Authorization": f"Bearer {OPENAI_KEY}", "Content-Type": "application/json"},
        )
        print(f"[PINGPONG] Curating {n_topics} dual-exhibit topics for {h_label}...", flush=True)
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw = json.loads(resp.read().decode("utf8"))
        all_topics.extend(json.loads(raw["choices"][0]["message"]["content"]).get("topics") or [])

    def _resolve_exhibit(ex: dict) -> dict:
        ex = dict(ex or {})
        ex["visual_caption"] = fix_v4_spelling(str(ex.get("visual_caption", "")).strip())[:150]
        vt = str(ex.get("visual_type", "key_stat_panel")).strip()
        if vt == "archival_photo":
            img_p, wtitle = v3.fetch_verified_wiki_image(ex.get("wiki_articles") or [])
            if img_p:
                ex["resolved_image"] = str(img_p)
                ex["wiki_title"] = wtitle
            else:
                ex["visual_type"] = "key_stat_panel"
        elif vt == "comic_cover":
            cf = str(ex.get("cover_file", "")).strip()
            if cf and (COVERS_DIR / cf).exists():
                ex["resolved_image"] = str(COVERS_DIR / cf)
            else:
                ex["visual_type"] = "key_stat_panel"
        for k in ("chart_title", "formula_label", "formula_main", "hero_value", "hero_label"):
            if ex.get(k):
                ex[k] = fix_v4_spelling(str(ex[k]))
        return ex

    cleaned = []
    for i, tp in enumerate(all_topics):
        tp["topic_tab"] = fix_v4_spelling(str(tp.get("topic_tab", f"TOPIC {i+1:02d}")).strip().upper())[:24]
        tp["kicker"] = fix_v4_spelling(str(tp.get("kicker", "THE FOUR-COLOR VAULT")).strip().upper())[:48]
        tp["headline"] = fix_v4_spelling(str(tp.get("headline", "")).strip())[:58]
        s0 = 12.0 if i == 0 else float(cleaned[-1]["end_sec"])
        raw_end = float(tp.get("end_sec", s0 + (dur - 12.0) / max(1, len(all_topics))))
        s1 = dur if i == len(all_topics) - 1 else max(s0 + 50.0, min(dur - 25.0, raw_end))
        tp["start_sec"] = round(s0, 2)
        tp["end_sec"] = round(s1, 2)

        raw_buls = tp.get("bullets") or []
        buls = []
        span = max(16.0, s1 - s0)
        for bi in range(4):
            b = raw_buls[bi] if bi < len(raw_buls) else {"tag": f"POINT {bi+1}", "text": tp["headline"]}
            bt = s0 if bi == 0 else float(b.get("t_sec", s0 + (span * bi / 4.0)))
            if bi > 0:
                bt = max(buls[-1]["t_sec"] + 5.0, min(s1 - (4 - bi) * 4.0, bt))
            buls.append({
                "tag": fix_v4_spelling(str(b.get("tag", f"POINT {bi+1}")).strip().upper())[:14],
                "text": fix_v4_spelling(str(b.get("text", "")).strip())[:94],
                "t_sec": round(bt, 2),
            })
        tp["bullets"] = buls
        tp["exhibit_1"] = _resolve_exhibit(tp.get("exhibit_1"))
        tp["exhibit_2"] = _resolve_exhibit(tp.get("exhibit_2"))
        cleaned.append(tp)

    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(json.dumps(cleaned, indent=2), encoding="utf8")
    vcounts = {}
    for c in cleaned:
        for ek in ("exhibit_1", "exhibit_2"):
            vt = c[ek]["visual_type"]
            vcounts[vt] = vcounts.get(vt, 0) + 1
    print(f"[PINGPONG] Curated {len(cleaned)} dual-exhibit topics ({len(cleaned)*2} exhibits): {vcounts}", flush=True)
    return cleaned


# ==============================================================================
# 4. V4 PING-PONG TOP STAGE RENDERER (PHASE A: TEXT L / IMG R -> PHASE B: IMG L / TEXT R)
# ==============================================================================
def render_v4_pingpong_states(show: dict, tp: dict, out_dir: Path, topic_idx: int) -> list[tuple[float, Path, bool]]:
    """Render all 4 timed states for one Topic:
      - bi=0,1 (Phase A): LEFT = Glowing New Topic Tab + Bullets 01..04 (active 01/02) | RIGHT = Exhibit #1
      - bi=2,3 (Phase B): PING-PONG FLIP! LEFT = Exhibit #2 | RIGHT = Section Text + Bullets 01..04 (active 03/04)
    Returns list of (t_sec_raw, png_path, is_crossfade_boundary)."""
    buls = tp["bullets"]
    ex1_html = v3._build_visual_html_v3(tp["exhibit_1"])
    ex2_html = v3._build_visual_html_v3(tp["exhibit_2"])
    results = []

    for active_bi in range(4):
        is_phase_b = active_bi >= 2
        pf = out_dir / f"topic_{topic_idx:02d}_bp{active_bi}_{'B' if is_phase_b else 'A'}.png"
        if not (pf.exists() and pf.stat().st_size > 10000):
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

            tab_cls = "topic-tab new-lit" if not is_phase_b else "topic-tab side-lit"
            tab_label = f"TOPIC {topic_idx+1:02d}  ·  {html_mod.escape(tp['topic_tab'])}"
            text_col_html = f"""
              <div class="text-panel">
                <div>
                  <div class="tab-bar-row">
                    <div class="{tab_cls}">{tab_label}</div>
                    <div class="phase-pill">{'DEEP DIVE · EXHIBIT FLIP' if is_phase_b else 'NEW TOPIC'}</div>
                  </div>
                  <div class="kicker-row"><div class="kicker-bar"></div><div class="kicker">{html_mod.escape(tp['kicker'])}</div></div>
                  <div class="headline">{html_mod.escape(tp['headline'])}</div>
                </div>
                <div class="bp-list">{''.join(b_rows)}</div>
                <div class="foot-credit"><span><b>{html_mod.escape(show['book_credit'])}</b>  ·  By Gregory D. Goyins</span><span>ComicBookStockExchange.com</span></div>
              </div>"""

            if not is_phase_b:
                # PHASE A: LEFT = New Topic Tab + Text | RIGHT = Exhibit #1
                left_html = text_col_html
                right_html = ex1_html
            else:
                # PHASE B (PING-PONG FLIP): LEFT = Exhibit #2 | RIGHT = Section Text
                left_html = ex2_html
                right_html = text_col_html

            html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {W}px; height: {TOP_H}px; overflow: hidden;
  background: radial-gradient(circle at 20% 22%, #0f1b33 0%, #091121 58%, #060a14 100%);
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
  display: flex; align-items: center; justify-content: space-between; padding: 0 44px;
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
  display: flex; gap: 28px; padding: 20px 44px 16px 44px; height: {TOP_H - 58}px;
}}
.pane {{ flex: 1; width: 902px; display: flex; min-width: 0; }}
.text-panel {{
  width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: space-between;
  background: rgba(10, 18, 34, 0.56); border: 1.5px solid rgba(110, 134, 170, 0.20);
  border-radius: 14px; padding: 18px 22px 14px 22px;
}}
.tab-bar-row {{ display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }}
.topic-tab {{
  font-size: 12px; font-weight: 700; letter-spacing: 0.15em; padding: 5px 14px; border-radius: 6px;
}}
.topic-tab.new-lit {{
  color: #ffffff; background: linear-gradient(90deg, rgba(56,189,248,0.34), rgba(225,73,91,0.22));
  border: 1.5px solid #38bdf8; box-shadow: 0 0 18px rgba(56,189,248,0.40);
}}
.topic-tab.side-lit {{
  color: #f4c44e; background: rgba(244,196,78,0.12); border: 1px solid rgba(244,196,78,0.48);
}}
.phase-pill {{ font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: #7e93b3; }}
.kicker-row {{ display: flex; align-items: center; gap: 10px; margin-bottom: 5px; }}
.kicker-bar {{ width: 5px; height: 17px; background: #e1495b; border-radius: 2px; }}
.kicker {{ font-size: 13px; font-weight: 700; letter-spacing: 0.17em; color: #e87b88; }}
.headline {{ font-size: 30px; font-weight: 600; color: #ffffff; line-height: 1.15; margin-bottom: 10px; }}
.bp-list {{ display: flex; flex-direction: column; gap: 9px; flex: 1; justify-content: center; }}
.bp-row {{
  display: flex; align-items: center; gap: 14px; padding: 11px 16px 11px 13px; border-radius: 9px;
  background: rgba(12, 22, 42, 0.46); border: 1px solid rgba(100, 124, 160, 0.16);
}}
.bp-row.done {{ background: rgba(12, 22, 42, 0.62); border-color: rgba(56, 189, 248, 0.18); }}
.bp-row.active {{
  background: linear-gradient(90deg, rgba(56, 189, 248, 0.24) 0%, rgba(56, 189, 248, 0.10) 64%, rgba(56, 189, 248, 0.02) 100%);
  border: 1.5px solid rgba(56, 189, 248, 0.85);
  box-shadow: 0 0 22px rgba(56, 189, 248, 0.24), inset 0 0 18px rgba(56, 189, 248, 0.10);
}}
.bp-bar {{ width: 4px; align-self: stretch; border-radius: 2px; background: rgba(100, 122, 156, 0.24); }}
.bp-row.done .bp-bar {{ background: rgba(56, 189, 248, 0.42); }}
.bp-row.active .bp-bar {{ background: #38bdf8; box-shadow: 0 0 12px rgba(56, 189, 248, 0.95); }}
.bp-num {{ font-size: 18px; font-weight: 700; color: #4e6282; min-width: 26px; font-variant-numeric: tabular-nums; }}
.bp-row.done .bp-num {{ color: #689ab8; }}
.bp-row.active .bp-num {{ color: #7dd3fc; }}
.bp-tag {{ font-size: 11px; font-weight: 700; letter-spacing: 0.15em; color: #5f7596; margin-bottom: 2px; }}
.bp-row.done .bp-tag {{ color: #7aa3be; }}
.bp-row.active .bp-tag {{ color: #38bdf8; }}
.bp-txt {{ font-size: 19px; font-weight: 400; color: #7085a6; line-height: 1.24; }}
.bp-row.done .bp-txt {{ color: #a7b8d0; }}
.bp-row.active .bp-txt {{ color: #ffffff; font-weight: 500; }}
.foot-credit {{
  font-size: 12px; color: #768bad; padding-top: 7px; border-top: 1px solid rgba(148, 163, 184, 0.16);
  display: flex; justify-content: space-between;
}}
.foot-credit b {{ color: #f4c44e; font-weight: 600; }}

.exhibit-card {{
  width: 100%; height: 100%; border-radius: 14px;
  background: linear-gradient(180deg, #0d1930 0%, #070d1b 100%);
  border: 1.5px solid rgba(244, 196, 78, 0.38); padding: 18px 22px 14px 22px;
  display: flex; flex-direction: column; justify-content: space-between;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.50);
}}
.exhibit-main {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; }}
.ex-title {{
  font-size: 15px; font-weight: 700; letter-spacing: 0.14em; color: #f4c44e;
  text-transform: uppercase; border-bottom: 1px solid rgba(244, 196, 78, 0.25); padding-bottom: 8px;
}}
.exhibit-cap {{
  margin-top: 10px; padding-top: 9px; border-top: 1px solid rgba(140, 165, 200, 0.18);
  font-size: 16px; color: #cbd7ea; line-height: 1.32;
}}
.photo-frame {{
  flex: 1; margin: 10px 0 2px 0; border-radius: 8px; overflow: hidden;
  background: #050912; border: 1px solid rgba(148, 163, 184, 0.22);
  display: flex; align-items: center; justify-content: center; padding: 8px; min-height: 0;
}}
.photo-frame img {{ max-width: 100%; max-height: 430px; object-fit: contain; border-radius: 4px; }}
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
.hero-box {{
  margin: 14px 0; padding: 22px 18px; text-align: center; border-radius: 10px;
  background: radial-gradient(circle at center, rgba(244, 196, 78, 0.16) 0%, rgba(6, 11, 23, 0.90) 78%);
  border: 1px solid rgba(244, 196, 78, 0.45);
}}
.hero-val {{ font-size: 48px; font-weight: 700; color: #f4c44e; }}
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
    <div class="pane">{left_html}</div>
    <div class="pane">{right_html}</div>
  </div>
</body></html>"""
            v3._chrome_screenshot(html_doc, W, TOP_H, pf)

        is_fade = (active_bi in (0, 2))  # Smooth cross-dissolve on New Topic open (0) AND mid-topic Ping-Pong flip (2)!
        results.append((float(buls[active_bi]["t_sec"]), pf, is_fade))
    return results


def build_smooth_top_pingpong_mp4(
    timeline_items: list[tuple[float, float, Path, bool]],
    out_mp4: Path,
    work_dir: Path,
    fade_sec: float = 0.65,
    fps: int = 24,
):
    """Assemble the 1920x696 top presentation track with smooth 0.65s cross-dissolves
    on every New Topic entry AND every mid-topic Left/Right Ping-Pong flip!"""
    seg_dir = work_dir / "top_pingpong_segs"
    if seg_dir.exists():
        shutil.rmtree(seg_dir, ignore_errors=True)
    seg_dir.mkdir(parents=True, exist_ok=True)

    concat_mp4s = []
    n_fade = max(2, int(round(fade_sec * fps)))
    prev_png = None

    for idx, (t0, t1, png, do_fade) in enumerate(timeline_items):
        dur = max(0.25, t1 - t0)
        used_fade = 0.0
        if do_fade and prev_png is not None and prev_png != png and dur > fade_sec + 0.35:
            im_a = Image.open(prev_png).convert("RGB")
            im_b = Image.open(png).convert("RGB")
            f_mp4 = seg_dir / f"top_{idx:03d}_fade.mp4"
            proc = subprocess.Popen(
                [
                    FFMPEG, "-y", "-v", "error",
                    "-f", "rawvideo", "-vcodec", "rawvideo",
                    "-s", f"{W}x{TOP_H}", "-pix_fmt", "rgb24", "-r", str(fps),
                    "-i", "-",
                    "-r", str(fps), "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "2200k", "-pix_fmt", "yuv420p",
                    str(f_mp4),
                ],
                stdin=subprocess.PIPE,
            )
            for fi in range(n_fade):
                u = fi / max(1, n_fade - 1)
                # Smooth ease-in-out dissolve
                alpha = u * u * (3.0 - 2.0 * u)
                proc.stdin.write(Image.blend(im_a, im_b, float(alpha)).tobytes())
            proc.stdin.close()
            if proc.wait() != 0:
                raise RuntimeError(f"Top crossfade {idx} failed")
            concat_mp4s.append(f_mp4)
            used_fade = n_fade / fps

        hold_dur = max(0.05, dur - used_fade)
        h_mp4 = seg_dir / f"top_{idx:03d}_hold.mp4"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-loop", "1", "-t", f"{hold_dur:.3f}", "-i", str(png),
            "-r", str(fps), "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1500k", "-pix_fmt", "yuv420p",
            str(h_mp4),
        ])
        concat_mp4s.append(h_mp4)
        prev_png = png

    cfile = seg_dir / "top_concat.txt"
    cfile.write_text("\n".join(f"file '{p}'" for p in concat_mp4s) + "\n", encoding="utf8")
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(cfile),
        "-c", "copy", str(out_mp4),
    ])
    print(f"[TOP] Built smooth Ping-Pong top track ({len(timeline_items)} timed states).", flush=True)


# ==============================================================================
# 5. FULL V4 UNCUT PRODUCER
# ==============================================================================
def produce_v4_episode(audio_src: Path, show: dict, out_mp4: Path, work_dir: Path, force_deck: bool = False, force_copyedit: bool = False):
    t_all = time.time()
    work_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    # 1. Master 100% UNCUT broadcast audio (+8s Season 1 intro, +10s final-chord outro)
    norm_wav = work_dir / "uncut_speech_norm.wav"
    if not norm_wav.exists():
        print(f"[AUDIO] Normalizing uncut source: {audio_src.name}...", flush=True)
        speech_arr = v3.normalize_to_wav(audio_src, norm_wav, sr=44100)
    else:
        speech_arr = v3.read_wav_f32(norm_wav)
    speech_dur = len(speech_arr) / 44100.0

    theme_wav = THEME_S1_WAV if show.get("season", 1) == 1 else THEME_S2_WAV
    mixed_arr, time_offset = v3.build_uncut_broadcast_mix(speech_arr, theme_wav, sr=44100, intro_lead_sec=8.0, outro_tail_sec=10.0)
    total_dur = len(mixed_arr) / 44100.0
    master_wav = work_dir / "master_broadcast_mix.wav"
    v3.write_wav_f32(master_wav, mixed_arr, sr=44100)
    print(f"[AUDIO] Mastered uncut broadcast: speech={speech_dur/60:.2f}m, total={total_dur/60:.2f}m", flush=True)

    # 2. Exact word-level Whisper transcription
    tx = v3.transcribe_words_exact(audio_src, work_dir / "whisper_words_exact.json")

    # 3. Bulletproof linear-autocorrelation + log-F0 + 13-MFCC diarization (Marcus=0, Elena=1)
    turns, labeled_words = v3.diarize_words_and_turns(speech_arr, 44100, tx.get("segments") or [], tx.get("words") or [])

    # 4. OCD Broadcast Copy-Editor pass (100% punctuation, capitalization, grammar & spelling!)
    polished_words = copy_edit_turns_ocd(turns, labeled_words, work_dir / "ocd_polished_words.json", force=force_copyedit)

    # 5. Build SINGLE SOURCE OF TRUTH subtitle_blocks[] -> drives BOTH ASS subtitles AND Rim-Lights!
    blocks = build_unified_subtitle_blocks(polished_words, time_offset, total_dur)
    sub_ass = work_dir / "v4_ocd_subtitles.ass"
    write_v4_per_host_ass(blocks, sub_ass)
    ass_esc = str(sub_ass).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")

    # 6. Curate & render Ping-Pong dual-exhibit Top Stage with smooth 0.65s cross-dissolves
    topics = curate_pingpong_topics_v4(show, tx, work_dir / "v4_pingpong_topics.json", force=force_deck)
    slides_dir = work_dir / "v4_pingpong_slides"
    if force_deck and slides_dir.exists():
        shutil.rmtree(slides_dir, ignore_errors=True)
    slides_dir.mkdir(parents=True, exist_ok=True)

    title_png = slides_dir / "title_top_v4.png"
    v3.render_v3_title_top_png(show, title_png)

    title_hold = time_offset + 8.0
    timeline_items = [(0.0, title_hold, title_png, False)]
    cursor = title_hold
    last_png = title_png

    print(f"[SLIDES] Rendering {len(topics)} Ping-Pong topics ({len(topics)*4} states) in quiet single Chrome pass...", flush=True)
    for ti, tp in enumerate(topics):
        states = render_v4_pingpong_states(show, tp, slides_dir, ti)
        tp_end = min(total_dur, float(tp["end_sec"]) + time_offset)
        for bi, (bt_raw, png, is_fade) in enumerate(states):
            t_s = max(cursor, bt_raw + time_offset)
            t_e = min(total_dur, (states[bi + 1][0] + time_offset) if bi + 1 < len(states) else tp_end)
            if t_e <= t_s + 0.25:
                continue
            timeline_items.append((t_s, t_e, png, is_fade))
            cursor = t_e
            last_png = png
    if cursor < total_dur - 0.1:
        timeline_items.append((cursor, total_dur, last_png, False))

    top_mp4 = work_dir / "top_pingpong_stage_v4.mp4"
    build_smooth_top_pingpong_mp4(timeline_items, top_mp4, work_dir, fade_sec=0.65, fps=24)

    # 7. Render 100% subtitle-locked Lower Host Console (162px portraits + website rim-lights + 24-bar meters)
    tpl_dir = work_dir / "v4_host_templates"
    tpl_dir.mkdir(parents=True, exist_ok=True)
    templates = v3.render_v3_host_bar_templates(tpl_dir)
    bar_mp4 = work_dir / "lower_console_bar_v4.mp4"
    render_v4_subtitle_locked_lower_bar(mixed_arr, 44100, blocks, time_offset, speech_dur, templates, bar_mp4, fps=12)

    # 8. Final 1080p Apple Silicon VideoToolbox composite
    print(f"[RENDER] Compositing final 1080p V4 Ping-Pong broadcast -> {out_mp4}...", flush=True)
    fc = (
        f"[0:v]fps=24,format=yuv420p[top];"
        f"[1:v]fps=24,format=yuv420p[bar];"
        f"[top][bar]vstack=inputs=2,ass='{ass_esc}',format=yuv420p[v]"
    )
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error",
        "-i", str(top_mp4),
        "-i", str(bar_mp4),
        "-i", str(master_wav),
        "-filter_complex", fc,
        "-map", "[v]", "-map", "2:a",
        "-t", f"{total_dur:.3f}",
        "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1850k", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-movflags", "+faststart", "-shortest",
        str(out_mp4),
    ])
    mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"[DONE V4] {out_mp4.name}: {total_dur/60:.2f}m | {mb:.1f} MB | elapsed {time.time() - t_all:.1f}s", flush=True)


def main():
    ap = argparse.ArgumentParser(description="Panel Profits Broadcast Visual Engine V4 (Ping-Pong + OCD Subtitles + Subtitle-Locked Rim-Lights)")
    ap.add_argument("--audio", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--code", default="S1 · PROLOGUE PT 1")
    ap.add_argument("--badge", default="SEASON 1 · PROLOGUE (PART 1 OF 3)")
    ap.add_argument("--kicker", default="BOOK ONE · PROLOGUE: THE VALHALLA OF AMERICAN MYTHOLOGY")
    ap.add_argument("--title", default="The Valhalla of American Mythology")
    ap.add_argument("--subtitle", default="Jazz, Comic Books, Superman & 1942 — How Ten-Cent Newsprint Became America's Modern Pantheon")
    ap.add_argument("--top-right", default="PROLOGUE · PART 1 OF 3")
    ap.add_argument("--book-credit", default="Panel Profits: The Architecture of Sequential Art Equities")
    ap.add_argument("--season", type=int, default=1)
    ap.add_argument("--force-deck", action="store_true")
    ap.add_argument("--force-copyedit", action="store_true")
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
    produce_v4_episode(
        Path(args.audio), show, Path(args.out), Path(args.work),
        force_deck=args.force_deck, force_copyedit=args.force_copyedit,
    )


if __name__ == "__main__":
    main()
