#!/usr/bin/env python3
"""Rebuild the broadcast commercial breaks at native 1080p (1920x1080) with:
  - Clear distinction: Panel Profits (the application) vs. The Comic Book Stock Exchange
    (the trading platform inside Panel Profits).
  - Clear distinction: Book One (The Architecture of Sequential Art Equities) vs.
    Book Two (The Necessity and Invention of a Persistent Financial Civilization).
  - Proper author attribution cadence: Gregory D. Goyins on first mention, then Goyins /
    Gregory D. Goyins' book — never wearing out the name, while inviting listeners to buy
    the books to follow along with the episodes.
  - Crisp 1920x1080 video with clean dark-navy lower-third overlays that NEVER clip text.
"""
import json
import os
import subprocess
import tempfile
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
APP_ROOT = Path("/Users/macuser/Documents/anti gravity panel profits/panel-profits")
CANON = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY")
ASSETS = CANON / "CBSE_OFFICIAL_MARKETING_ASSETS"
ADS_DIR = CANON / "COMMERCIAL_BREAKS_AND_CUES" / "BROADCAST_MASTERS"
THEME_WAV = CANON / "THEME_MUSIC" / "PANEL_PROFITS_OFFICIAL_THEME_INTRO_25SEC.wav"

ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
ELEVEN_KEY = ENV["ELEVENLABS_API_KEY"]

W, H = 1920, 1080
NAVY_DARK = (9, 17, 33)
GOLD = (216, 180, 90)
WHITE = (244, 247, 252)
MUTED = (182, 195, 215)

# ElevenLabs voice IDs matching our existing broadcast roster
VOICES = {
    "roger": "CwhRBWXzGAHq8TQ4Fs17",
    "george": "JBFqnCBsd6RMkjVDRZzb",
    "sarah": "EXAVITQu4vr4xnSDxMaL",
}

SCRIPTS = {
    "break_01_beta": {
        "voice": "roger",
        "text": (
            "We'll be right back with the rest of today's forensic analysis. "
            "But first — if you've spent any time tracking sequential art, you know the truth: "
            "price guides lag months behind, auction comps are scattered across opaque platforms, "
            "and nobody has ever given comic books the mathematical discipline of a real capital market. "
            "Until now. "
            "Inside the Panel Profits application sits The Comic Book Stock Exchange — our live trading "
            "and simulation platform at ComicBookStockExchange.com. "
            "Built on over three point four million verified comic records, Panel Profits tracks sovereign "
            "blue-label census scarcity, real-time valuation surfaces, and institutional order-book mechanics "
            "with zero synthetic noise. "
            "Private Beta access opens soon. Claim your priority seat on The Comic Book Stock Exchange platform "
            "at ComicBookStockExchange.com/beta. "
            "That's ComicBookStockExchange.com/beta."
        ),
        "clip": ASSETS / "02_Superhero_Jumping_Building_10s_Hero.mp4",
        "top_left": "SPONSOR BREAK  ·  PANEL PROFITS APPLICATION",
        "top_right": "THE FOUR-COLOR VAULT",
        "sub_line": "THE COMIC BOOK STOCK EXCHANGE PLATFORM  ·  PRIVATE BETA WAITLIST",
        "url_line": "COMICBOOKSTOCKEXCHANGE.COM/BETA",
    },
    "break_02_book_s1": {
        "voice": "george",
        "text": (
            "What you are hearing on this episode is only the surface of fifteen years of archival research. "
            "To follow every citation, census ledger, and historical framework discussed in Season One, "
            "read the foundational volume by Gregory D. Goyins: "
            "Panel Profits: The Architecture of Sequential Art Equities. "
            "Over seven hundred pages of original scholarship — from the birth of the Golden Age "
            "to the mathematical formalization of cultural equity and survival ledgers. "
            "Goyins' book is not a fan guide; it is the definitive textbook built so you can follow along "
            "chapter by chapter with every case study on this show. "
            "Order the digital edition or reserve the clothbound library volume of "
            "The Architecture of Sequential Art Equities right now at ComicBookStockExchange.com/book."
        ),
        "clip": ASSETS / "01_CBSE_30s_Cinematic_Trading_Floor_Opener.mp4",
        "top_left": "BOOK ONE  ·  PANEL PROFITS: THE ARCHITECTURE OF SEQUENTIAL ART EQUITIES",
        "top_right": "BY GREGORY D. GOYINS",
        "sub_line": "FOLLOW ALONG WITH SEASON ONE  ·  DIGITAL & CLOTHBOUND EDITIONS",
        "url_line": "COMICBOOKSTOCKEXCHANGE.COM/BOOK",
    },
    "break_02_book_s2": {
        "voice": "george",
        "text": (
            "If you want every equation, census surface, and institutional case file we unpack in Season Two "
            "right in front of you, pick up Gregory D. Goyins' landmark sequel: "
            "Panel Profits: The Necessity and Invention of a Persistent Financial Civilization. "
            "Where Book One — The Architecture of Sequential Art Equities — established the historical "
            "foundation, Book Two delivers the complete quantitative engine behind the Panel Profits application "
            "and The Comic Book Stock Exchange platform: hedonic pricing surfaces, hoard lockup physics, "
            "catalyst cascades, circuit breakers, and the twenty-five institutional firms. "
            "Keep Goyins' book open as you listen so you can follow every formula and archival plate in full detail. "
            "Order Book Two — alongside Book One — at ComicBookStockExchange.com/book."
        ),
        "clip": ASSETS / "01_CBSE_30s_Cinematic_Trading_Floor_Opener.mp4",
        "top_left": "BOOK TWO  ·  THE NECESSITY AND INVENTION OF A PERSISTENT FINANCIAL CIVILIZATION",
        "top_right": "BY GREGORY D. GOYINS",
        "sub_line": "FOLLOW ALONG WITH SEASON TWO  ·  BOOK ONE & BOOK TWO AVAILABLE NOW",
        "url_line": "COMICBOOKSTOCKEXCHANGE.COM/BOOK",
    },
    "break_03_donate": {
        "voice": "sarah",
        "reuse_vo": ADS_DIR / "break_03_donate_vo.mp3",
        "clip": ASSETS / "04_SEEDANCE2_TRADING_FLOOR_SUPERHERO_AD.mp4",
        "top_left": "INDEPENDENT SCHOLARSHIP  ·  PANEL PROFITS RESEARCH ENDOWMENT",
        "top_right": "THE FOUR-COLOR VAULT",
        "sub_line": "ZERO GRADING SPONSORSHIPS  ·  SUPPORT INDEPENDENT ARCHIVAL RESEARCH",
        "url_line": "COMICBOOKSTOCKEXCHANGE.COM/DONATE",
    },
}


def load_font(size: int, bold: bool = False):
    for p in ("/System/Library/Fonts/HelveticaNeue.ttc", "/System/Library/Fonts/Helvetica.ttc"):
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size, index=1 if bold else 0)
            except Exception:
                return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def tts_elevenlabs(voice_key: str, text: str, out_mp3: Path):
    vid = VOICES[voice_key]
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{vid}"
    payload = json.dumps({
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {"stability": 0.55, "similarity_boost": 0.78, "style": 0.25, "use_speaker_boost": True},
    }).encode("utf8")
    req = urllib.request.Request(
        url,
        data=payload,
        method="POST",
        headers={
            "xi-api-key": ELEVEN_KEY,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        out_mp3.write_bytes(resp.read())


def make_chime(sr: int = 44100, dur: float = 0.85, rising: bool = True) -> np.ndarray:
    t = np.linspace(0, dur, int(sr * dur), endpoint=False, dtype=np.float32)
    freqs = (523.25, 659.25, 783.99) if rising else (783.99, 659.25, 523.25)
    sig = np.zeros_like(t)
    for idx, f in enumerate(freqs):
        onset = idx * 0.08
        m = t >= onset
        dt = t[m] - onset
        env = np.exp(-dt * 5.2) * np.minimum(1.0, dt / 0.015)
        sig[m] += 0.22 * env * np.sin(2.0 * np.pi * f * dt)
    sig = np.clip(sig, -0.9, 0.9) * 18000.0
    return np.column_stack([sig, sig]).astype(np.float32)


def read_wav_f32(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32).reshape(-1, 2)


def write_wav_f32(path: Path, arr: np.ndarray, sr: int = 44100):
    peak = float(np.max(np.abs(arr))) if len(arr) else 1.0
    if peak > 31000.0:
        arr = arr * (31000.0 / peak)
    i16 = np.clip(arr, -32767, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(i16.tobytes())


def make_overlay_png(cfg: dict, out_png: Path):
    """Transparent 1920x1080 broadcast banner overlay that cleanly covers source clip edges with ZERO clipping."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Top navy bar (height 84px + 4px gold rule)
    draw.rectangle([0, 0, W, 84], fill=NAVY_DARK + (248,))
    draw.rectangle([0, 84, W, 88], fill=GOLD + (255,))

    f_top_l = load_font(23, bold=True)
    f_top_r = load_font(22, bold=False)
    draw.text((46, 28), cfg["top_left"], fill=GOLD + (255,), font=f_top_l)
    rw = draw.textlength(cfg["top_right"], font=f_top_r)
    draw.text((W - 46 - rw, 29), cfg["top_right"], fill=MUTED + (255,), font=f_top_r)

    # Bottom solid broadcast CTA lower-third (y=880..1080, cleanly covers any baked-in source lower bar!)
    draw.rectangle([0, 880, W, H], fill=NAVY_DARK + (250,))
    draw.rectangle([0, 876, W, 880], fill=GOLD + (255,))

    f_sub = load_font(26, bold=True)
    f_url = load_font(52, bold=True)
    draw.text((54, 912), cfg["sub_line"], fill=WHITE + (255,), font=f_sub)
    draw.text((54, 962), cfg["url_line"], fill=GOLD + (255,), font=f_url)

    img.save(out_png, "PNG")


def build_break(key: str, cfg: dict):
    sr = 44100
    work = Path(tempfile.mkdtemp(prefix=f"pp_ad_{key}_"))
    vo_mp3 = ADS_DIR / f"{key}_vo.mp3"
    if "reuse_vo" in cfg and cfg["reuse_vo"].exists():
        vo_mp3 = cfg["reuse_vo"]
        print(f"[{key}] Reusing existing VO: {vo_mp3.name}", flush=True)
    else:
        print(f"[{key}] Synthesizing ElevenLabs VO ({cfg['voice']})...", flush=True)
        tts_elevenlabs(cfg["voice"], cfg["text"], vo_mp3)

    vo_wav = work / "vo.wav"
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(vo_mp3),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=9",
        "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(vo_wav),
    ])
    vo = read_wav_f32(vo_wav)
    theme = read_wav_f32(THEME_WAV)
    chime_in = make_chime(sr, 0.85, rising=True)
    chime_out = make_chime(sr, 0.85, rising=False)

    pre = int(1.0 * sr)
    post = int(1.2 * sr)
    total_n = pre + len(vo) + post
    bed = np.tile(theme, (total_n // len(theme) + 2, 1))[:total_n] * 0.14
    # Fade bed edges
    f_edge = int(0.4 * sr)
    bed[:f_edge] *= np.linspace(0.0, 1.0, f_edge)[:, None]
    bed[-f_edge:] *= np.linspace(1.0, 0.0, f_edge)[:, None]

    mix = bed.copy()
    mix[:len(chime_in)] += chime_in
    mix[pre:pre + len(vo)] += vo
    mix[-len(chime_out):] += chime_out

    master_wav = ADS_DIR / f"{key}_master.wav"
    master_m4a = ADS_DIR / f"{key}_master.m4a"
    write_wav_f32(master_wav, mix, sr)
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(master_wav),
        "-c:a", "aac_at", "-b:a", "224k", "-ar", "44100", "-ac", "2",
        "-movflags", "+faststart", str(master_m4a),
    ])
    dur = len(mix) / sr

    overlay_png = work / "overlay.png"
    make_overlay_png(cfg, overlay_png)

    out_mp4 = ADS_DIR / f"{key}_1080p.mp4"
    # Crop slightly off top/bottom of source clip so baked-in old badges are completely gone, scale cleanly to 1920x1080, overlay sharp 1080p banners
    vf = (
        "[0:v]crop=iw:ih*0.76:0:ih*0.10,"
        "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
        "unsharp=3:3:0.4:3:3:0.0,fps=24,format=yuv420p[bg];"
        "[bg][1:v]overlay=0:0:format=auto[v]"
    )
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error",
        "-stream_loop", "-1", "-i", str(cfg["clip"]),
        "-loop", "1", "-i", str(overlay_png),
        "-i", str(master_m4a),
        "-filter_complex", vf,
        "-map", "[v]", "-map", "2:a",
        "-t", f"{dur:.3f}",
        "-r", "24", "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-movflags", "+faststart",
        str(out_mp4),
    ])
    print(f"[{key}] Built {out_mp4.name} ({dur:.2f}s, {out_mp4.stat().st_size/1e6:.1f} MB)", flush=True)


if __name__ == "__main__":
    ADS_DIR.mkdir(parents=True, exist_ok=True)
    for k, c in SCRIPTS.items():
        build_break(k, c)
    print("ALL 1080P COMMERCIAL BREAK MASTERS BUILT SUCCESSFULLY!", flush=True)
