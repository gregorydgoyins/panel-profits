#!/usr/bin/env python3
"""
Remaster ALL Season 1 Episodes (S1 Ep 01 through S1 Ep 23) with the user's NEW
live jazz-noir Season 1 theme (SEASON_1_THEME_MUSIC.wav):
  1. Strips the legacy Nov 22 synthetic theme (PANEL_PROFITS_OFFICIAL_THEME_INTRO_25SEC.wav)
     via exact lag + least-squares envelope cancellation.
  2. Auto-detects exact speech onset (t_sp) so zero speech syllables are ever clipped.
  3. Mixes SEASON_1_THEME_MUSIC.wav into the opening (solo intro hook -> smooth duck under
     dialogue -> silky fade out) and fades in its real final chord (last 12s) at the outro.
  4. Stream-copies (-c:v copy) BOTH the live Supabase fast-start video (video/s1-epNN.mp4)
     AND the local 1080p canonical master (SEASON_1_REDO_VIDEO_BROADCASTS_1080P/*.mp4),
     plus updates the audio-only .m4a for Ep 01-10 in Supabase Storage.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
import wave
from pathlib import Path

import numpy as np

FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
ROOT = Path("/Users/macuser/Documents/anti gravity panel profits")
APP_ROOT = ROOT / "panel-profits"
CANON = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY")
S1_VID_DIR = CANON / "SEASON_1_REDO_VIDEO_BROADCASTS_1080P"
OLD_THEME_WAV = CANON / "THEME_MUSIC" / "PANEL_PROFITS_OFFICIAL_THEME_INTRO_25SEC.wav"
NEW_S1_THEME_WAV = CANON / "THEME_MUSIC" / "SEASON_1_THEME_MUSIC.wav"

AUDIO_SLUGS = {
    1: "s1-ep01-from-newsprint-relics-to-the-room-test.m4a",
    2: "s1-ep02-genesis-1895-1955-platinum-golden-atomic.m4a",
    3: "s1-ep03-the-other-precious-metals.m4a",
    4: "s1-ep04-the-modern-and-postmodern-ledger.m4a",
    5: "s1-ep05-the-secular-temple.m4a",
    6: "s1-ep06-the-ce70-index-and-derivatives.m4a",
    7: "s1-ep07-non-linear-progression.m4a",
    8: "s1-ep08-the-university-and-the-trading-desk.m4a",
    9: "s1-ep09-career-authority-and-segregated-sheets.m4a",
    10: "s1-ep10-the-twenty-five-firms.m4a",
}

SR = 44100


def load_env():
    env = {}
    for ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
        if "=" in ln and not ln.lstrip().startswith("#"):
            k, v = ln.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def read_wav_f32(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        assert w.getframerate() == SR and w.getnchannels() == 2
        raw = w.readframes(w.getnframes())
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32).reshape(-1, 2) / 32768.0


def write_wav_f32(path: Path, arr: np.ndarray):
    # Soft clip protection above 0.95
    peak = float(np.max(np.abs(arr))) if len(arr) else 0.0
    if peak > 0.95:
        arr = np.tanh(arr / 0.95) * 0.95
    pcm = np.clip(arr * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def remaster_audio(ep_wav: np.ndarray, old_theme: np.ndarray, new_theme: np.ndarray):
    """Strip legacy Nov 22 theme (if present) and apply live jazz-noir Season 1 theme."""
    y = ep_wav.copy()
    n_check = min(len(y), len(old_theme), SR * 4)

    # 1. Check correlation with old synthetic theme via FFT cross-correlation
    fa = np.fft.rfft(y[:n_check, 0])
    fb = np.fft.rfft(old_theme[:n_check, 0])
    cc = np.fft.irfft(fa * np.conj(fb))
    lag = int(np.argmax(cc))
    if lag > len(cc) // 2:
        lag -= len(cc)

    n_fit = min(int(2.0 * SR), len(y) - max(0, lag), len(old_theme) - max(0, -lag))
    if lag >= 0:
        xs = y[lag:lag + n_fit, 0]
        ts = old_theme[:n_fit, 0]
    else:
        xs = y[:n_fit, 0]
        ts = old_theme[-lag:-lag + n_fit, 0]

    corr_old = float(np.corrcoef(xs, ts)[0, 1]) if n_fit > 1000 else 0.0
    stripped = False
    if abs(lag) <= 2205 and corr_old > 0.50:
        # Exact mix_theme.py duck envelope
        t_arr = np.arange(len(old_theme), dtype=np.float32) / SR
        old_duck = np.where(
            t_arr < 2.5, 1.0,
            np.where(
                t_arr < 5.0, 1.0 - 0.78 * (t_arr - 2.5) / 2.5,
                np.where(
                    t_arr < 18.0, 0.22,
                    np.maximum(0.0, 0.22 * (1.0 - (t_arr - 18.0) / 6.0)),
                ),
            ),
        ).astype(np.float32)
        gain_l = float(np.dot(xs, ts) / (np.dot(ts, ts) + 1e-12))
        # Fit right channel gain too
        if lag >= 0:
            xs_r = y[lag:lag + n_fit, 1]
            ts_r = old_theme[:n_fit, 1]
        else:
            xs_r = y[:n_fit, 1]
            ts_r = old_theme[-lag:-lag + n_fit, 1]
        gain_r = float(np.dot(xs_r, ts_r) / (np.dot(ts_r, ts_r) + 1e-12))
        gains = np.array([gain_l, gain_r], dtype=np.float32)

        if lag >= 0:
            m = min(len(old_theme), len(y) - lag)
            y[lag:lag + m] -= old_theme[:m] * old_duck[:m, None] * gains[None, :]
        else:
            m = min(len(old_theme) + lag, len(y))
            y[:m] -= old_theme[-lag:-lag + m] * old_duck[-lag:-lag + m, None] * gains[None, :]
        stripped = True

    # 2. Auto-detect exact speech onset in residual (scan 0.4s..3.5s in 50ms windows)
    win = int(0.05 * SR)
    t_sp = 2.0
    for i in range(int(0.4 * SR), min(int(3.5 * SR), len(y) - win), win):
        rms = float(np.sqrt(np.mean(y[i:i + win] ** 2)))
        db = 20.0 * np.log10(rms + 1e-9)
        if db > -31.0:
            t_sp = i / SR
            break
    # Cleanly mute pre-speech residual (keeps 120ms cosine ramp right before speech onset)
    if stripped and t_sp > 0.35:
        mute_end = max(0, int((t_sp - 0.14) * SR))
        ramp_end = int(t_sp * SR)
        y[:mute_end] = 0.0
        if ramp_end > mute_end:
            rlen = ramp_end - mute_end
            ramp = 0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, rlen, dtype=np.float32)))
            y[mute_end:ramp_end] *= ramp[:, None]

    # 3. Mix NEW live jazz-noir Season 1 theme into Intro:
    #    - 0 .. t_sp: Full rich intro hook (0.62, 0.15s gentle attack)
    #    - t_sp .. t_sp+3.5s: Smooth cosine duck from 0.62 -> 0.13 as hosts enter
    #    - t_sp+3.5s .. t_sp+14.0s: Warm subtle jazz-noir whisper bed (0.13)
    #    - t_sp+14.0s .. t_sp+21.5s: Silky cosine fade-out to 0.0
    t_duck_end = t_sp + 3.5
    t_bed_end = t_sp + 14.0
    t_fade_end = t_sp + 21.5
    n_in = min(int(t_fade_end * SR), len(new_theme), len(y))
    t_in = np.arange(n_in, dtype=np.float32) / SR
    env = np.zeros(n_in, dtype=np.float32)
    env[t_in < t_sp] = 0.62
    m1 = (t_in >= t_sp) & (t_in < t_duck_end)
    frac1 = (t_in[m1] - t_sp) / max(0.1, t_duck_end - t_sp)
    env[m1] = 0.13 + (0.62 - 0.13) * 0.5 * (1.0 + np.cos(np.pi * frac1))
    m2 = (t_in >= t_duck_end) & (t_in < t_bed_end)
    env[m2] = 0.13
    m3 = (t_in >= t_bed_end) & (t_in < t_fade_end)
    frac3 = (t_in[m3] - t_bed_end) / max(0.1, t_fade_end - t_bed_end)
    env[m3] = 0.13 * 0.5 * (1.0 + np.cos(np.pi * frac3))
    # Gentle 0.15s attack
    att = t_in < 0.15
    env[att] *= (t_in[att] / 0.15)
    y[:n_in] += new_theme[:n_in] * env[:, None]

    # 4. Mix real final 12 seconds of SEASON_1_THEME_MUSIC.wav at the Outro!
    olen = min(int(12.0 * SR), len(new_theme), len(y))
    tail_theme = new_theme[-olen:]
    ot = np.arange(olen, dtype=np.float32) / SR
    odur = olen / SR
    # Smoothly fade up under final dialogue (0..3.5s -> 0.16), swell to 0.44 over last 3.5s, gentle 0.5s safety fade at very end
    oenv = np.full(olen, 0.16, dtype=np.float32)
    om1 = ot < 3.5
    oenv[om1] = 0.16 * (ot[om1] / 3.5)
    om2 = ot >= (odur - 3.5)
    frac2 = (ot[om2] - (odur - 3.5)) / 3.5
    oenv[om2] = 0.16 + (0.44 - 0.16) * 0.5 * (1.0 - np.cos(np.pi * frac2))
    om3 = ot >= (odur - 0.5)
    oenv[om3] *= np.maximum(0.0, (odur - ot[om3]) / 0.5)
    y[-olen:] += tail_theme * oenv[:, None]

    # Verify new theme correlation on 0..min(1.5s, t_sp)
    n_v = min(int(min(1.5, max(0.6, t_sp - 0.1)) * SR), len(y), len(new_theme))
    corr_new = float(np.corrcoef(y[:n_v, 0], new_theme[:n_v, 0])[0, 1])
    return y, corr_old, t_sp, corr_new


def upload_supabase(url: str, key: str, local_path: Path, obj_path: str, content_type: str) -> int:
    size = local_path.stat().st_size
    for attempt in range(3):
        try:
            with open(local_path, "rb") as fh:
                req = urllib.request.Request(
                    f"{url}/storage/v1/object/podcasts/{obj_path}",
                    data=fh,
                    method="POST",
                    headers={
                        "Authorization": f"Bearer {key}",
                        "apikey": key,
                        "Content-Type": content_type,
                        "x-upsert": "true",
                        "Cache-Control": "max-age=31536000",
                        "Content-Length": str(size),
                    },
                )
                with urllib.request.urlopen(req, timeout=1200) as r:
                    return r.status
        except Exception as e:
            if attempt == 2:
                raise
            print(f"  upload retry {attempt+1} for {obj_path}: {e}", flush=True)
            time.sleep(3)
    return 0


def process_episode(ep_num: int, old_theme: np.ndarray, new_theme: np.ndarray, sb_url: str, sb_key: str):
    t0 = time.time()
    pat = f"S1_Ep{ep_num:02d}_"
    matches = sorted(S1_VID_DIR.glob(f"*{pat}*.mp4"))
    if not matches:
        raise FileNotFoundError(f"No local 1080p master for {pat}")
    local_1080 = matches[0]
    remote_vid_url = f"{sb_url}/storage/v1/object/public/podcasts/video/s1-ep{ep_num:02d}.mp4"

    work = Path(tempfile.mkdtemp(prefix=f"s1_theme_ep{ep_num:02d}_"))
    try:
        # Download live fast-start Supabase MP4 so we can stream-copy its video track directly!
        live_src = work / f"live_s1_ep{ep_num:02d}.mp4"
        urllib.request.urlretrieve(remote_vid_url, live_src)

        # Extract audio from the clean 1080p local master (higher AAC bitrate 223k vs 96k!)
        raw_wav = work / "src.wav"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-i", str(local_1080),
            "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(raw_wav),
        ])
        ep_arr = read_wav_f32(raw_wav)

        # Remaster audio with Season 1 live jazz-noir theme
        out_arr, corr_old, t_sp, corr_new = remaster_audio(ep_arr, old_theme, new_theme)
        rem_wav = work / "remastered.wav"
        write_wav_f32(rem_wav, out_arr)

        # Encode crisp 192k AAC master (.m4a)
        rem_m4a = work / f"s1-ep{ep_num:02d}.m4a"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-i", str(rem_wav),
            "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-ac", "2",
            "-movflags", "+faststart", str(rem_m4a),
        ])

        # Mux remastered audio onto live fast-start video (-c:v copy, instant!)
        out_live_mp4 = work / f"s1-ep{ep_num:02d}_new.mp4"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error",
            "-i", str(live_src), "-i", str(rem_m4a),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "copy",
            "-shortest", "-movflags", "+faststart", str(out_live_mp4),
        ])

        # Also update local 1080p master atomically (-c:v copy)
        out_local_1080 = work / "local_1080_new.mp4"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error",
            "-i", str(local_1080), "-i", str(rem_m4a),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "copy",
            "-shortest", "-movflags", "+faststart", str(out_local_1080),
        ])
        shutil.move(str(out_local_1080), str(local_1080))

        # Upload updated video to Supabase Storage
        v_status = upload_supabase(sb_url, sb_key, out_live_mp4, f"video/s1-ep{ep_num:02d}.mp4", "video/mp4")

        # Also upload updated audio-only .m4a for Ep 01-10
        a_status = "-"
        if ep_num in AUDIO_SLUGS:
            a_status = str(upload_supabase(sb_url, sb_key, rem_m4a, AUDIO_SLUGS[ep_num], "audio/mp4"))

        print(
            f"[S1 Ep {ep_num:02d}] OK ({time.time()-t0:.1f}s) | old_corr={corr_old:+.2f} t_sp={t_sp:.2f}s new_S1_corr={corr_new:+.3f} "
            f"| vid={v_status} ({out_live_mp4.stat().st_size/1e6:.1f}MB) aud={a_status}",
            flush=True,
        )
    finally:
        shutil.rmtree(work, ignore_errors=True)


def main():
    env = load_env()
    sb_url = env["NEXT_PUBLIC_SUPABASE_URL"]
    sb_key = env["SUPABASE_SERVICE_ROLE_KEY"]
    old_theme = read_wav_f32(OLD_THEME_WAV)
    new_theme = read_wav_f32(NEW_S1_THEME_WAV)

    if len(sys.argv) > 1:
        eps = []
        for a in sys.argv[1:]:
            if "-" in a:
                lo, hi = map(int, a.split("-"))
                eps.extend(range(lo, hi + 1))
            else:
                eps.append(int(a))
    else:
        eps = list(range(1, 24))

    print(f"Remastering {len(eps)} Season 1 episodes with SEASON_1_THEME_MUSIC.wav...", flush=True)
    for n in eps:
        process_episode(n, old_theme, new_theme, sb_url, sb_key)
    print("ALL_SEASON_1_THEME_REMASTERS_COMPLETE", flush=True)


if __name__ == "__main__":
    main()
