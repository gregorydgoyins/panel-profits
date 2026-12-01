#!/usr/bin/env python3
"""Comb through ALL 33 episodes (S1 Ep 01-23 from 1080p MP4s + S1 Ep 24 + S2 Prologue..Ep 08)
using cached Whisper transcripts (and transcribing S1 Ep 01-23 in parallel via OpenAI Whisper),
and generate a complete episode-by-episode audit report for:
  1. Third-person host self-references (Elena/Rostovo/Marcus/Vance mentioned in audio)
  2. Full legal name overuse ("Gregory D. Goyins" repeated after initial mention)
  3. Mispronunciations of Goyins (GOY-ins -> Goines/Goynes/Goyens/Goyan/Goins/etc.)
"""
import concurrent.futures
import json
import re
import shutil
import subprocess
import tempfile
import time
import urllib.request
import uuid
from pathlib import Path

FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
APP_ROOT = Path("/Users/macuser/Documents/anti gravity panel profits/panel-profits")
TX_DIR = APP_ROOT / "scripts" / "transcripts"
S1_VID_DIR = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY/SEASON_1_REDO_VIDEO_BROADCASTS_1080P")
REPORT_MD = Path("/Users/macuser/Documents/anti gravity panel profits/PODCAST_33_EPISODE_VOICE_AND_NAME_AUDIT.md")
TX_DIR.mkdir(parents=True, exist_ok=True)

ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
OPENAI_KEY = ENV["OPENAI_API_KEY"]


def get_duration(path: Path) -> float:
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", r.stderr)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0.0


def whisper_chunk(mp3_path: Path) -> dict:
    boundary = f"----WebKitFormBoundary{uuid.uuid4().hex}"
    # Deliberately NO name spelling prompt bias so Whisper reveals TRUE spoken pronunciation (Goines vs Goyins)!
    fields = [
        ("model", "whisper-1"),
        ("response_format", "verbose_json"),
        ("language", "en"),
    ]
    parts = []
    for name, val in fields:
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{val}\r\n'.encode("utf8"))
    parts.append(
        f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{mp3_path.name}"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode("utf8")
        + mp3_path.read_bytes() + b"\r\n"
    )
    parts.append(f"--{boundary}--\r\n".encode("utf8"))
    body = b"".join(parts)
    req = urllib.request.Request(
        "https://api.openai.com/v1/audio/transcriptions",
        data=body,
        method="POST",
        headers={"Authorization": f"Bearer {OPENAI_KEY}", "Content-Type": f"multipart/form-data; boundary={boundary}", "Content-Length": str(len(body))},
    )
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=240) as resp:
                return json.loads(resp.read().decode("utf8"))
        except Exception as exc:
            if attempt == 3:
                raise
            time.sleep(4 * (attempt + 1))


def transcribe_s1_video(ep_num: int, mp4: Path) -> Path:
    ep_id = f"s1-ep{ep_num:02d}"
    out_json = TX_DIR / f"{ep_id}.json"
    if out_json.exists():
        return out_json
    dur = get_duration(mp4)
    work = Path(tempfile.mkdtemp(prefix=f"pp_s1tx_{ep_id}_"))
    chunk_sec = 1200.0  # 20 min @ 32k mono ~4.8MB
    segs = []
    offset = 0.0
    idx = 0
    while offset < dur - 0.5:
        idx += 1
        span = min(chunk_sec, dur - offset)
        c_mp3 = work / f"c{idx}.mp3"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-ss", f"{offset:.2f}", "-t", f"{span:.2f}",
            "-i", str(mp4), "-vn", "-ac", "1", "-ar", "16000", "-b:a", "32k", str(c_mp3),
        ])
        res = whisper_chunk(c_mp3)
        for s in res.get("segments", []):
            segs.append({
                "start": round(offset + float(s["start"]), 2),
                "end": round(offset + float(s["end"]), 2),
                "text": s["text"].strip(),
            })
        offset += chunk_sec
    out_json.write_text(json.dumps({"id": ep_id, "source": str(mp4), "duration_sec": round(dur, 2), "segments": segs}, indent=1), encoding="utf8")
    shutil.rmtree(work, ignore_errors=True)
    print(f"[{ep_id}] Transcribed ({len(segs)} segs, {dur/60:.1f}m)", flush=True)
    return out_json


def fmt_ts(sec: float) -> str:
    m, s = divmod(int(sec), 60)
    return f"{m:02d}:{s:02d}"


def audit_all():
    # 1. Transcribe S1 Ep 01..23 in parallel (4 workers)
    s1_files = []
    for n in range(1, 24):
        matches = sorted(S1_VID_DIR.glob(f"The_Four_Color_Vault_S1_Ep{n:02d}_*.mp4"))
        if matches:
            s1_files.append((n, matches[0]))
    print(f"Checking/transcribing {len(s1_files)} Season 1 episodes (4 workers)...", flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(transcribe_s1_video, n, p) for n, p in s1_files]
        for f in concurrent.futures.as_completed(futs):
            f.result()

    # 2. Audit ALL 33 transcripts (S1 Ep 01..24 + S2 Prologue + S2 Ep 01..08)
    order = [f"s1-ep{n:02d}" for n in range(1, 25)] + ["s2-prologue"] + [f"s2-ep{n:02d}" for n in range(1, 9)]
    md = [
        "# Complete 33-Episode Audio Audit — Self-References, Full-Name Overuse & `GOY-ins` Pronunciation",
        "",
        "| Episode | Duration | Full Legal Name (`Gregory D. Goyins`) | Total Author Mentions | Mispronunciation Hits (`Goines`/`Goyens`/`Goins`/etc.) | Third-Person Host Refs (`Rostovo`/`Vance` full/bio) | Direct Address (`Elena`/`Marcus`) |",
        "|---|---:|---:|---:|---:|---:|---:|",
    ]
    details = []

    for ep_id in order:
        jp = TX_DIR / f"{ep_id}.json"
        if not jp.exists():
            continue
        d = json.loads(jp.read_text(encoding="utf8"))
        segs = d.get("segments", [])
        dur_m = f"{int(d.get('duration_sec', 0)//60)}m"
        full_txt = " ".join(s["text"] for s in segs)

        full_legal = re.findall(r"\bGregory(?:\s+D\.?)?\s+(?:Goyins|Goines|Goynes|Goins|Goyens|Goyan|Coins|Boyins|Going|Goyn)\b", full_txt, re.I)
        all_last = re.findall(r"\b(?:Mr\.?\s+)?(?:Goyins|Goines|Goynes|Goins|Goyens|Goyan|Goyn)\b", full_txt, re.I)
        mispron_segs = []
        for s in segs:
            ms = re.findall(r"\b(?:Goines|Goynes|Goins|Goyens|Goyan|Goyn|Gregory\s+D\.?\s+Coins|Gregory\s+D\.?\s+Going)\b", s["text"], re.I)
            if ms:
                mispron_segs.append((fmt_ts(s["start"]), ms, s["text"].strip()))

        # Distinguish third-person host self-reference ("Dr. Elena Rostovo", "Rostovo", "Marcus Vance", "Vance", "Whitfield", "Medallion") vs normal direct address ("Elena," / "Marcus,")
        third_person_segs = []
        direct_addr_cnt = 0
        for s in segs:
            t = s["text"].strip()
            if re.search(r"\b(?:Dr\.?\s+Elena|Rostov[ao]?|Marcus\s+Vance|\bVance\b|Whitfield\s+University|Medallion\s+Renaissance)\b", t, re.I):
                third_person_segs.append((fmt_ts(s["start"]), t))
            elif re.search(r"\b(?:Elena|Marcus)\b", t, re.I):
                direct_addr_cnt += 1

        md.append(
            f"| **{ep_id}** | {dur_m} | {len(full_legal)} | {len(all_last)} | {len(mispron_segs)} | **{len(third_person_segs)}** | {direct_addr_cnt} |"
        )
        if third_person_segs or len(full_legal) >= 3 or mispron_segs:
            details.append(f"\n### {ep_id.upper()} (`full_legal={len(full_legal)}`, `total_mentions={len(all_last)}`, `mispron={len(mispron_segs)}`, `third_person_host={len(third_person_segs)}`)")
            if third_person_segs:
                details.append("- **Third-person host / bio references:**")
                for ts, txt in third_person_segs[:8]:
                    details.append(f"  - `[{ts}]` {txt}")
            if mispron_segs:
                details.append("- **Suspected `GOY-ins` mispronunciations (Whisper heard non-`Goyins`):**")
                for ts, ms, txt in mispron_segs[:6]:
                    details.append(f"  - `[{ts}]` ({', '.join(ms)}) — {txt}")

    md.append("\n## Detailed Flagged Timestamps by Episode")
    md.extend(details)
    REPORT_MD.write_text("\n".join(md) + "\n", encoding="utf8")
    print(f"\nAUDIT COMPLETE -> {REPORT_MD}", flush=True)


if __name__ == "__main__":
    audit_all()
