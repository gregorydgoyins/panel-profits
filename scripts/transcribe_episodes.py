#!/usr/bin/env python3
"""Transcribe podcast episode raw .m4a files with exact word- & segment-level timestamps
using OpenAI Whisper API (`whisper-1`), caching results to scripts/transcripts/{id}.json.
Splits files >18 minutes into overlapping-free 15-minute 16kHz mono MP3 chunks (~7 MB each)
so every chunk stays safely under Whisper's 25 MB limit and timestamps stitch cleanly.
"""
import json
import mimetypes
import os
import subprocess
import sys
import tempfile
import urllib.request
import uuid
from pathlib import Path

import re

FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
APP_ROOT = Path("/Users/macuser/Documents/anti gravity panel profits/panel-profits")
OUT_DIR = APP_ROOT / "scripts" / "transcripts"
OUT_DIR.mkdir(parents=True, exist_ok=True)

ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
OPENAI_KEY = ENV["OPENAI_API_KEY"]

EPISODE_SOURCES = {
    "s1-ep24": Path("/Users/macuser/Downloads/How_Cheap_Comics_Become_Multi-Million_Assets.m4a"),
    "s2-prologue": Path("/Users/macuser/Downloads/How_Action_Comics_Reached_Six_Million_Dollars.m4a"),
    "s2-ep01": Path("/Users/macuser/Downloads/How_Vintage_Comics_Become_Financial_Assets.m4a"),
    "s2-ep02": Path("/Users/macuser/Downloads/The_Wall_Street_Math_Behind_Comic_Books.m4a"),
    "s2-ep03": Path("/Users/macuser/Downloads/How_Wall_Street_Math_Prices_Comic_Books.m4a"),
    "s2-ep04": Path("/Users/macuser/Downloads/Building_a_Stock_Exchange_for_Comic_Books.m4a"),
    "s2-ep05": Path("/Users/macuser/Downloads/Why_Human_Psychology_Rules_Collectible_Markets.m4a"),
    "s2-ep06": Path("/Users/macuser/Downloads/The_Physics_of_Comic_Book_Pricing.m4a"),
    "s2-ep07": Path("/Users/macuser/Downloads/Financial_Engineering_for_Rare_Comic_Books.m4a"),
    "s2-ep08": Path("/Users/macuser/Downloads/How_Corporate_Bureaucracy_Triggers_Market_Crashes.m4a"),
}


def get_duration(path: Path) -> float:
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", r.stderr)
    if not m:
        raise RuntimeError(f"Could not parse duration for {path}")
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))


def whisper_transcribe_chunk(mp3_path: Path) -> dict:
    boundary = f"----WebKitFormBoundary{uuid.uuid4().hex}"
    fields = [
        ("model", "whisper-1"),
        ("response_format", "verbose_json"),
        ("timestamp_granularities[]", "word"),
        ("timestamp_granularities[]", "segment"),
        ("language", "en"),
        ("prompt", "Marcus Vance and Dr. Elena Rostovo host The Four-Color Vault podcast discussing Panel Profits by Gregory D. Goyins and The Comic Book Stock Exchange, including CGC grades, CE70, Action Comics, Amazing Fantasy, hedonic pricing, Kyle's lambda, kappa, eta, zeta, xi, and financial equations."),
    ]
    parts = []
    for name, val in fields:
        parts.append(
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="{name}"\r\n\r\n'
            f"{val}\r\n".encode("utf8")
        )
    file_bytes = mp3_path.read_bytes()
    parts.append(
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{mp3_path.name}"\r\n'
        f"Content-Type: audio/mpeg\r\n\r\n".encode("utf8")
        + file_bytes + b"\r\n"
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
    import time
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=300) as resp:
                return json.loads(resp.read().decode("utf8"))
        except Exception as exc:
            if attempt == 3:
                raise
            print(f"    Whisper transient error ({exc}), retrying in {5*(attempt+1)}s...", flush=True)
            time.sleep(5 * (attempt + 1))


def transcribe_episode(ep_id: str, force: bool = False):
    out_json = OUT_DIR / f"{ep_id}.json"
    if out_json.exists() and not force:
        d = json.loads(out_json.read_text(encoding="utf8"))
        print(f"[{ep_id}] Cached ({len(d.get('segments', []))} segments, {len(d.get('words', []))} words)", flush=True)
        return out_json

    src = EPISODE_SOURCES[ep_id]
    dur = get_duration(src)
    chunk_sec = 900.0  # 15 minutes (~7 MB at 64k mono)
    work = Path(tempfile.mkdtemp(prefix=f"pp_tx_{ep_id}_"))
    all_segments = []
    all_words = []
    offset = 0.0
    idx = 0
    print(f"[{ep_id}] Transcribing {src.name} ({dur/60:.1f} min)...", flush=True)
    while offset < dur - 0.5:
        idx += 1
        span = min(chunk_sec, dur - offset)
        chunk_mp3 = work / f"chunk_{idx:02d}.mp3"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error",
            "-ss", f"{offset:.3f}", "-t", f"{span:.3f}",
            "-i", str(src),
            "-ac", "1", "-ar", "16000", "-b:a", "64k",
            str(chunk_mp3),
        ])
        res = whisper_transcribe_chunk(chunk_mp3)
        for seg in res.get("segments", []):
            all_segments.append({
                "start": round(offset + float(seg["start"]), 3),
                "end": round(offset + float(seg["end"]), 3),
                "text": seg["text"].strip(),
            })
        for w in res.get("words", []):
            all_words.append({
                "start": round(offset + float(w["start"]), 3),
                "end": round(offset + float(w["end"]), 3),
                "word": w["word"].strip(),
            })
        print(f"  [{ep_id}] chunk {idx}: {offset:.0f}s..{offset+span:.0f}s -> {len(res.get('segments', []))} segs, {len(res.get('words', []))} words", flush=True)
        offset += chunk_sec

    out = {
        "id": ep_id,
        "source": str(src),
        "duration_sec": round(dur, 3),
        "segments": all_segments,
        "words": all_words,
    }
    out_json.write_text(json.dumps(out, indent=1), encoding="utf8")
    print(f"[{ep_id}] Saved {out_json.name} ({len(all_segments)} segments, {len(all_words)} words)", flush=True)
    import shutil
    shutil.rmtree(work, ignore_errors=True)
    return out_json


if __name__ == "__main__":
    targets = [a for a in sys.argv[1:] if a != "--force"]
    force = "--force" in sys.argv[1:]
    if not targets:
        targets = list(EPISODE_SOURCES.keys())
    for ep in targets:
        transcribe_episode(ep, force=force)
