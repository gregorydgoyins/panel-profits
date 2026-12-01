#!/usr/bin/env python3
"""Studio broadcast producer for Panel Profits / The Four-Color Vault.

Takes a raw NotebookLM .m4a episode + its canonical chapter HTML/TXT + pertinent covers,
and produces:
  1. Complete broadcast audio master (.m4a):
       - Official 25s Panel Profits intro theme (ducked under hosts)
       - 3 spoken ElevenLabs commercial break CTAs + chime stingers (/beta, /book, /donate)
         inserted cleanly at natural silence pauses (~30%, ~65%, pre-outro)
       - 16s outro theme swell & fade-out
       - EBU R128 -16 LUFS loudness normalization, 224k AAC +faststart
  2. Matching Season 1-grade 720p HD visual broadcast video (.mp4):
       - Exact Season 1 navy/gold broadcast frame with top header & bottom host bar
         (Marcus Vance & Dr. Elena Rostovo portraits + VU meters + progress bar)
       - Opening title card with official Book cover
       - Pertinent episode-specific archival plates & comic covers (extracted from that
         chapter's FINAL_PUBLICATION.html + curated chapter cover set) paired with
         authentic chapter section headlines & 3 key bullet points
       - Full-motion 720p commercial break interstitials spliced at exact break timestamps
  3. Uploads both .m4a and .mp4 to Supabase Storage (`podcasts/` and `podcasts/video/`)
     and verifies HTTP 206 range-streaming.
"""
import base64
import hashlib
import html as html_mod
import io
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import textwrap
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
ROOT = Path("/Users/macuser/Documents/anti gravity panel profits")
APP_ROOT = ROOT / "panel-profits"
CANON = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY")
PUB_ED = Path("/Users/macuser/Desktop/PANEL_PROFITS_PUBLICATION_EDITION")
THEME_WAV = CANON / "THEME_MUSIC" / "PANEL_PROFITS_OFFICIAL_THEME_INTRO_25SEC.wav"
ADS_DIR = CANON / "COMMERCIAL_BREAKS_AND_CUES" / "BROADCAST_MASTERS"
FRAMES_DIR = CANON / "CBSE_OFFICIAL_MARKETING_ASSETS" / "frames"
COVERS_DIR = APP_ROOT / "public" / "covers"
BOOK2_COVER = CANON / "CBSE_OFFICIAL_MARKETING_ASSETS" / "panel-profits-book-two-cover.jpg"
BOOK1_COVER = APP_ROOT / "public" / "audio" / "podcasts" / "art" / "master_podcast_hero.png"
S2_ARCHIVE = CANON / "SEASON_2_THE_PERSISTENT_FINANCIAL_CIVILIZATION"
S1_24_ARCHIVE = CANON / "SEASON_1_FINALE_EPISODE_24_NOTEBOOKLM"

W, H = 1280, 720
NAVY = (14, 26, 48)
NAVY_DARK = (9, 17, 33)
GOLD = (216, 180, 90)
RED = (196, 48, 48)
WHITE = (242, 245, 250)
MUTED = (165, 178, 198)
DIM = (110, 126, 150)

# Load Supabase credentials from panel-profits/.env.local
ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
SUPA_URL = ENV["NEXT_PUBLIC_SUPABASE_URL"]
SUPA_KEY = ENV["SUPABASE_SERVICE_ROLE_KEY"]


def load_font(size: int, bold: bool = False):
    candidates = (
        [
            "/System/Library/Fonts/HelveticaNeue.ttc",
            "/System/Library/Fonts/Helvetica.ttc",
            "/Library/Fonts/Arial Bold.ttf",
        ]
        if bold
        else [
            "/System/Library/Fonts/HelveticaNeue.ttc",
            "/System/Library/Fonts/Helvetica.ttc",
            "/Library/Fonts/Arial.ttf",
        ]
    )
    idx = 1 if bold else 0
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size, index=idx if p.endswith(".ttc") else 0)
            except Exception:
                try:
                    return ImageFont.truetype(p, size)
                except Exception:
                    pass
    return ImageFont.load_default()


def circle_avatar(path: Path, size: int = 58, active: bool = False) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    im = ImageOps.fit(im, (size, size), method=Image.Resampling.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    out = Image.new("RGBA", (size + 8, size + 8), (0, 0, 0, 0))
    border_col = GOLD if active else (75, 92, 120)
    ImageDraw.Draw(out).ellipse((0, 0, size + 7, size + 7), fill=border_col + (255,))
    out.paste(im, (4, 4), mask)
    return out


def draw_chrome(img: Image.Image, season_header: str, ep_header: str, progress: float, speaker: int = 0):
    """Draw exact Season 1 navy/gold broadcast chrome + Marcus & Elena host bar."""
    draw = ImageDraw.Draw(img)
    f_hdr = load_font(15, bold=True)
    f_hdr_r = load_font(14, bold=False)
    f_name = load_font(17, bold=True)
    f_role = load_font(12, bold=False)

    # Top bar
    draw.rectangle([0, 0, W, 44], fill=NAVY_DARK)
    draw.text((28, 13), "THE FOUR-COLOR VAULT  ·  PANEL PROFITS", fill=GOLD, font=f_hdr)
    rw = draw.textlength(ep_header, font=f_hdr_r)
    draw.text((W - 28 - rw, 14), ep_header, fill=MUTED, font=f_hdr_r)
    draw.rectangle([0, 44, W, 47], fill=GOLD)

    # Bottom host bar
    draw.rectangle([0, 616, W, H], fill=NAVY_DARK)
    draw.rectangle([0, 614, W, 617], fill=GOLD)

    # Avatars
    marcus_av = circle_avatar(FRAMES_DIR / "host_marcus.jpg", 54, active=(speaker == 0))
    elena_av = circle_avatar(FRAMES_DIR / "host_elena.jpg", 54, active=(speaker == 1))
    img.paste(marcus_av, (36, 631), marcus_av)
    img.paste(elena_av, (656, 631), elena_av)

    # Names & credentials
    draw.text((108, 637), "Marcus Vance", fill=WHITE if speaker == 0 else MUTED, font=f_name)
    draw.text((108, 661), "Senior Desk Analyst · Medallion Renaissance", fill=DIM, font=f_role)

    draw.text((728, 637), "Dr. Elena Rostovo", fill=WHITE if speaker == 1 else MUTED, font=f_name)
    draw.text((728, 661), "Tenured Professor · Whitfield University", fill=DIM, font=f_role)

    # Broadcast VU bars
    for k in range(10):
        x_m = 445 + k * 14
        lit_m = speaker == 0 and k < 7
        col_m = GOLD if (lit_m and k < 6) else (RED if lit_m else (45, 58, 82))
        draw.rectangle([x_m, 656, x_m + 9, 664], fill=col_m)

        x_e = 1075 + k * 14
        lit_e = speaker == 1 and k < 7
        col_e = GOLD if (lit_e and k < 6) else (RED if lit_e else (45, 58, 82))
        draw.rectangle([x_e, 656, x_e + 9, 664], fill=col_e)

    # Progress bar along bottom edge
    draw.rectangle([0, H - 5, W, H], fill=(28, 42, 68))
    pw = int(W * max(0.0, min(1.0, progress)))
    if pw > 0:
        draw.rectangle([0, H - 5, pw, H], fill=GOLD)


def make_title_slide(show: dict, out_png: Path):
    img = Image.new("RGB", (W, H), NAVY)
    draw_chrome(img, show["season_label"], show["top_right"], 0.01, speaker=0)
    draw = ImageDraw.Draw(img)

    f_kick = load_font(15, bold=True)
    f_title = load_font(44, bold=True)
    f_sub = load_font(21, bold=False)
    f_meta = load_font(17, bold=False)

    # Gold bar + kicker
    draw.rectangle([82, 140, 90, 162], fill=GOLD)
    draw.text((104, 142), show["kicker"], fill=GOLD, font=f_kick)

    # Wrapped title
    y = 186
    for line in textwrap.wrap(show["title"], width=27)[:3]:
        draw.text((82, y), line, fill=WHITE, font=f_title)
        y += 54

    # Red accent rule
    y += 8
    draw.rectangle([82, y, 275, y + 4], fill=RED)
    y += 28

    # Subtitle
    for line in textwrap.wrap(show["subtitle"], width=48)[:3]:
        draw.text((82, y), line, fill=MUTED, font=f_sub)
        y += 30

    y += 26
    draw.text((82, y), show["book_credit"], fill=GOLD, font=f_meta)
    draw.text((82, y + 28), "Hosted by Marcus Vance & Dr. Elena Rostovo", fill=MUTED, font=f_meta)

    # Right-hand Book Cover
    cov_path = BOOK1_COVER if show["season"] == 1 else BOOK2_COVER
    if cov_path.exists():
        cov = Image.open(cov_path).convert("RGB")
        cov.thumbnail((340, 460), Image.Resampling.LANCZOS)
        cw, ch = cov.size
        cx = 860 + (340 - cw) // 2
        cy = 96 + (460 - ch) // 2
        draw.rectangle([cx - 5, cy - 5, cx + cw + 5, cy + ch + 5], outline=GOLD, width=3)
        img.paste(cov, (cx, cy))

    img.save(out_png, "PNG")


def make_content_slide(show: dict, slide: dict, img_obj: Image.Image, caption: str, progress: float, speaker: int, out_png: Path):
    img = Image.new("RGB", (W, H), NAVY)
    draw_chrome(img, show["season_label"], show["top_right"], progress, speaker=speaker)
    draw = ImageDraw.Draw(img)

    # Left-hand archival frame (x=54..610, y=82..556)
    box_x, box_y, box_w, box_h = 54, 82, 554, 466
    # Subtle matte container
    draw.rectangle([box_x, box_y, box_x + box_w, box_y + box_h], fill=(22, 34, 56), outline=GOLD, width=3)
    pic = img_obj.convert("RGB")
    pic.thumbnail((box_w - 20, box_h - 20), Image.Resampling.LANCZOS)
    pw, ph = pic.size
    px = box_x + (box_w - pw) // 2
    py = box_y + (box_h - ph) // 2
    img.paste(pic, (px, py))

    f_cap = load_font(13, bold=False)
    cap_clean = (caption or "Archival Reference · Panel Profits Collection")[:74]
    draw.text((box_x, box_y + box_h + 12), f"Archival Reference · {cap_clean}", fill=DIM, font=f_cap)

    # Right-hand editorial panel (x=654..1224)
    rx = 654
    f_sec = load_font(14, bold=True)
    f_head = load_font(34, bold=True)
    f_bul = load_font(20, bold=False)

    draw.rectangle([rx, 108, rx + 8, 128], fill=GOLD)
    draw.text((rx + 20, 109), slide["kicker"].upper()[:52], fill=GOLD, font=f_sec)

    y = 148
    for line in textwrap.wrap(slide["headline"], width=28)[:3]:
        draw.text((rx, y), line, fill=WHITE, font=f_head)
        y += 42

    y += 8
    draw.rectangle([rx, y, rx + 180, y + 4], fill=RED)
    y += 28

    bullet_colors = [GOLD, RED, GOLD]
    for bi, bullet in enumerate(slide["bullets"][:3]):
        bcol = bullet_colors[bi % len(bullet_colors)]
        draw.rectangle([rx, y + 7, rx + 10, y + 17], fill=bcol)
        lines = textwrap.wrap(bullet, width=44)[:3]
        for li, line in enumerate(lines):
            draw.text((rx + 22, y + li * 27), line, fill=WHITE if bi == 0 else MUTED, font=f_bul)
        y += len(lines) * 27 + 20
        if y > 565:
            break

    img.save(out_png, "PNG")


def extract_html_plates(html_path: Path) -> list[tuple[Image.Image, str]]:
    """Extract embedded base64 plates and clean captions from a FINAL_PUBLICATION.html."""
    out = []
    if not html_path or not html_path.exists():
        return out
    raw = html_path.read_text(encoding="utf8", errors="ignore")
    for m in re.finditer(
        r'<figure class="plate[^"]*"><img[^>]+src="data:image/(?:jpeg|png);base64,([^"]+)"[^>]*>(?:<figcaption>(.*?)</figcaption>)?',
        raw,
        flags=re.S,
    ):
        try:
            data = base64.b64decode(m.group(1))
            im = Image.open(io.BytesIO(data)).convert("RGB")
            cap_html = m.group(2) or ""
            cap = re.sub(r"<[^>]+>", "", cap_html)
            cap = html_mod.unescape(re.sub(r"\s+", " ", cap)).strip()
            # Keep title portion of caption
            m_t = re.match(r"Plate \d+\.\s*([^.]+)\.", cap)
            title = m_t.group(1).strip() if m_t else cap[:64]
            if title.lower() == "plate" or not title:
                title = "Panel Profits Canonical Plate"
            out.append((im, title))
        except Exception:
            pass
    return out


def load_cover_images(cover_names: list[str]) -> list[tuple[Image.Image, str]]:
    out = []
    for name in cover_names:
        for base in (COVERS_DIR, COVERS_DIR / "ce70", CANON / "BOOK_2_PLATE_RESERVE" / "images", PUB_ED / "BOOK_2_PLATE_RESERVE" / "images"):
            p = base / name
            if p.exists():
                try:
                    im = Image.open(p).convert("RGB")
                    label = re.sub(r"[_\-]+", " ", p.stem).title()
                    out.append((im, label))
                    break
                except Exception:
                    pass
    return out


def extract_slides_from_txt(txt_path: Path, max_slides: int = 36) -> list[dict]:
    """Parse real section headings & crisp key takeaway bullets from the chapter's canonical .txt."""
    raw = txt_path.read_text(encoding="utf8", errors="ignore")
    sections = []
    cur_h2 = "Key Analysis"
    cur_head = None
    cur_paras = []

    def flush():
        nonlocal cur_head, cur_paras
        if cur_head and cur_paras:
            bullets = []
            for p in cur_paras:
                if p.startswith("["):
                    continue
                sents = re.split(r"(?<=[.!?])\s+", p.strip())
                for s in sents:
                    s = s.strip()
                    if 35 <= len(s) <= 145 and not s.startswith(("Table ", "Figure ", "Equation ")):
                        bullets.append(s)
                        if len(bullets) >= 3:
                            break
                if len(bullets) >= 3:
                    break
            if bullets:
                sections.append({"kicker": cur_h2, "headline": cur_head, "bullets": bullets[:3]})
        cur_paras = []

    for ln in raw.splitlines():
        s = ln.strip()
        if not s:
            continue
        if s.startswith("## ") or re.match(r"^(?:ACT |PART |PILLAR |SECTION |CHAPTER |LAW |\d+\.\d+ )", s):
            flush()
            clean = re.sub(r"^(?:##\s*)?(?:[P\d]+\.\d+\s+)?", "", s).strip()
            cur_h2 = clean[:48]
            cur_head = clean[:68]
        elif s.startswith("### ") or (s.isupper() and 8 <= len(s) <= 72 and not s.startswith(("=", "-"))):
            flush()
            clean = re.sub(r"^(?:###\s*)?(?:[P\d]+\.\d+(?:\.\d+)?\s+)?", "", s).strip()
            cur_head = clean.title()[:68] if clean.isupper() else clean[:68]
        else:
            if cur_head is None:
                cur_head = cur_h2
            cur_paras.append(s)
    flush()

    # Ensure at least 12 slides even for flat plain-text scripts
    if len(sections) < 12:
        paras = [p.strip() for p in re.split(r"\n\s*\n", raw) if len(p.strip()) > 120]
        step = max(1, len(paras) // 24)
        sections = []
        for idx in range(0, len(paras), step):
            p = paras[idx]
            sents = [x.strip() for x in re.split(r"(?<=[.!?])\s+", p) if len(x.strip()) >= 28]
            if sents:
                sections.append({"kicker": "BROADCAST BRIEFING", "headline": sents[0][:66], "bullets": (sents[1:4] or sents[:3])})
            if len(sections) >= 24:
                break

    if not sections:
        return [{"kicker": "PANEL PROFITS", "headline": "Quantitative Sequential Art Analysis", "bullets": ["Empirical census scarcity and institutional valuation."]}] * 12
    if len(sections) <= max_slides:
        return sections
    # Evenly sample across the full chapter
    idxs = [int(round(i * (len(sections) - 1) / (max_slides - 1))) for i in range(max_slides)]
    return [sections[i] for i in idxs]


def find_silence_split(wav_path: Path, target_sec: float, window: float = 45.0) -> float:
    """Find the cleanest natural speech pause within ±window seconds of target_sec."""
    start = max(10.0, target_sec - window)
    dur = window * 2.0
    r = subprocess.run(
        [
            FFMPEG, "-hide_banner", "-ss", f"{start:.2f}", "-t", f"{dur:.2f}",
            "-i", str(wav_path),
            "-af", "silencedetect=noise=-32dB:d=0.45",
            "-f", "null", "-",
        ],
        capture_output=True, text=True,
    )
    mids = []
    cur_start = None
    for ln in r.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([\d.]+)", ln)
        m2 = re.search(r"silence_end:\s*([\d.]+)", ln)
        if m1:
            cur_start = float(m1.group(1))
        elif m2 and cur_start is not None:
            mid = start + 0.5 * (cur_start + float(m2.group(1)))
            mids.append(mid)
            cur_start = None
    if not mids:
        return target_sec
    return min(mids, key=lambda t: abs(t - target_sec))


def read_wav_f32(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32).reshape(-1, 2)


def write_wav_f32(path: Path, arr: np.ndarray, sr: int = 44100):
    peak = float(np.max(np.abs(arr))) if len(arr) else 1.0
    if peak > 31500.0:
        arr = arr * (31500.0 / peak)
    i16 = np.clip(arr, -32767, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(i16.tobytes())


def upload_supabase(local_path: Path, obj_path: str, ctype: str):
    size = local_path.stat().st_size
    with open(local_path, "rb") as fh:
        req = urllib.request.Request(
            f"{SUPA_URL}/storage/v1/object/podcasts/{obj_path}",
            data=fh,
            method="POST",
            headers={
                "Authorization": f"Bearer {SUPA_KEY}",
                "apikey": SUPA_KEY,
                "Content-Type": ctype,
                "x-upsert": "true",
                "Cache-Control": "max-age=31536000",
                "Content-Length": str(size),
            },
        )
        with urllib.request.urlopen(req, timeout=1200) as r:
            status = r.status
    pub_url = f"{SUPA_URL}/storage/v1/object/public/podcasts/{obj_path}"
    vreq = urllib.request.Request(pub_url, headers={"Range": "bytes=0-1023"})
    with urllib.request.urlopen(vreq, timeout=30) as vr:
        return status, vr.status, vr.headers.get("Content-Range")


def produce_episode(show: dict):
    sr = 44100
    work = Path(tempfile.mkdtemp(prefix=f"pp_show_{show['id']}_"))
    print(f"\n================================================================", flush=True)
    print(f"PRODUCING {show['code']} — {show['title']}", flush=True)
    print(f"================================================================", flush=True)

    # 1. Decode raw NotebookLM audio to 44.1kHz stereo PCM
    raw_wav = work / "raw.wav"
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(show["raw_src"]),
        "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(raw_wav),
    ])
    ep = read_wav_f32(raw_wav)
    ep_sec = len(ep) / sr
    print(f"Raw speech duration: {ep_sec:.1f}s", flush=True)

    # 2. Find clean natural silence pauses at ~30% and ~65% for mid-roll CTAs
    t1 = find_silence_split(raw_wav, ep_sec * 0.30, window=45.0)
    t2 = find_silence_split(raw_wav, ep_sec * 0.65, window=45.0)
    s1 = int(t1 * sr)
    s2 = int(t2 * sr)
    print(f"Natural commercial break points: Break 1 @ {t1:.1f}s, Break 2 @ {t2:.1f}s, Break 3 @ pre-outro", flush=True)

    # Load theme + 3 mastered commercial spots
    theme = read_wav_f32(THEME_WAV)
    b1_wav = read_wav_f32(ADS_DIR / "break_01_beta_master.wav")
    b2_wav = read_wav_f32(ADS_DIR / "break_02_book_master.wav")
    b3_wav = read_wav_f32(ADS_DIR / "break_03_donate_master.wav")

    # Normalize speech segment amplitude slightly to match broadcast level before mixing theme
    def mix_part1(seg):
        lead = int(2.0 * sr)
        out = np.zeros((lead + len(seg), 2), dtype=np.float32)
        out[lead:] = seg
        n_in = min(len(theme), len(out))
        t_arr = np.arange(n_in, dtype=np.float32) / sr
        env = np.zeros(n_in, dtype=np.float32)
        env[t_arr < 2.0] = 0.88
        m1 = (t_arr >= 2.0) & (t_arr < 4.5)
        env[m1] = 0.88 - 0.70 * ((t_arr[m1] - 2.0) / 2.5)
        m2 = (t_arr >= 4.5) & (t_arr < 18.0)
        env[m2] = 0.18
        m3 = (t_arr >= 18.0) & (t_arr < 24.5)
        env[m3] = 0.18 * (1.0 - (t_arr[m3] - 18.0) / 6.5)
        out[:n_in] += theme[:n_in] * env[:, None]
        # 0.25s clean fade-out into Break 1
        fo = int(0.25 * sr)
        out[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
        return out

    def pad_seg(seg):
        out = seg.copy()
        fi = int(0.20 * sr)
        fo = int(0.25 * sr)
        out[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
        out[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
        return out

    def make_outro_tail():
        """Clean 10s official theme outro swell after Break 3."""
        olen = min(int(10.0 * sr), len(theme))
        ot = np.arange(olen, dtype=np.float32) / sr
        env = np.full(olen, 0.82, dtype=np.float32)
        fi = ot < 1.0
        env[fi] = 0.82 * (ot[fi] / 1.0)
        fo = ot > 7.0
        env[fo] = 0.82 * np.maximum(0.0, (10.0 - ot[fo]) / 3.0)
        return theme[:olen] * env[:, None]

    seg1 = mix_part1(ep[:s1])
    seg2 = pad_seg(ep[s1:s2])
    seg3 = pad_seg(ep[s2:])
    outro_tail = make_outro_tail()

    # Write individual speech segment masters (normalized) for exact video segment sync
    seg_wavs = []
    for idx, arr in enumerate([seg1, seg2, seg3], 1):
        p_raw = work / f"seg{idx}_raw.wav"
        p_m4a = work / f"seg{idx}.m4a"
        write_wav_f32(p_raw, arr, sr)
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-i", str(p_raw),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-c:a", "aac_at", "-b:a", "224k", "-ar", "44100", "-ac", "2",
            str(p_m4a),
        ])
        seg_wavs.append((p_m4a, len(arr) / sr))

    outro_raw = work / "outro_raw.wav"
    outro_m4a = work / "outro.m4a"
    write_wav_f32(outro_raw, outro_tail, sr)
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(outro_raw),
        "-c:a", "aac_at", "-b:a", "224k", "-ar", "44100", "-ac", "2",
        str(outro_m4a),
    ])

    # Assemble FULL broadcast master audio (.m4a) cleanly
    full_audio_wav = work / "full_audio.wav"
    full_parts = []
    for p_m4a, _ in [seg_wavs[0]]:
        wtmp = work / "n1.wav"
        subprocess.check_call([FFMPEG, "-y", "-v", "error", "-i", str(p_m4a), "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(wtmp)])
        full_parts.append(read_wav_f32(wtmp))
    full_parts.append(b1_wav)
    for idx, p_m4a in [(2, seg_wavs[1][0]), (3, seg_wavs[2][0])]:
        wtmp = work / f"n{idx}.wav"
        subprocess.check_call([FFMPEG, "-y", "-v", "error", "-i", str(p_m4a), "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(wtmp)])
        full_parts.append(read_wav_f32(wtmp))
        if idx == 2:
            full_parts.append(b2_wav)
        else:
            full_parts.append(b3_wav)
    full_parts.append(outro_tail)

    full_mix = np.vstack(full_parts)
    write_wav_f32(full_audio_wav, full_mix, sr)

    archive_m4a = show["archive_m4a"]
    archive_m4a.parent.mkdir(parents=True, exist_ok=True)
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(full_audio_wav),
        "-c:a", "aac_at", "-b:a", "224k", "-ar", "44100", "-ac", "2",
        "-movflags", "+faststart",
        str(archive_m4a),
    ])
    total_sec = len(full_mix) / sr
    dur_fmt = f"{int(total_sec // 60)}m {int(total_sec % 60):02d}s"
    print(f"Master audio ready: {archive_m4a.name} ({dur_fmt}, {archive_m4a.stat().st_size/1e6:.1f} MB)", flush=True)

    # 3. Collect pertinent visual images (chapter plates + curated episode covers)
    images = extract_html_plates(show.get("chapter_html"))
    images += load_cover_images(show.get("extra_covers", []))
    if not images:
        images = load_cover_images(["action_comics_1.jpg", "amazing_fantasy_15.jpg", "batman_1.jpg", "fantastic_four_1.jpg"])
    print(f"Pertinent episode images loaded: {len(images)}", flush=True)

    slides = extract_slides_from_txt(show["chapter_txt"], max_slides=38)
    print(f"Chapter slides extracted: {len(slides)}", flush=True)

    # 4. Build 3 video segments matching seg1, seg2, seg3 durations + outro card
    # Distribute slides across seg1, seg2, seg3 proportionally
    d1, d2, d3 = seg_wavs[0][1], seg_wavs[1][1], seg_wavs[2][1]
    d_sum = d1 + d2 + d3
    n_tot = len(slides)
    n1 = max(4, int(round(n_tot * d1 / d_sum)))
    n2 = max(4, int(round(n_tot * d2 / d_sum)))
    n3 = max(4, n_tot - n1 - n2)
    slide_groups = [slides[:n1], slides[n1:n1 + n2], slides[n1 + n2:]]

    title_png = work / "slide_title.png"
    make_title_slide(show, title_png)

    seg_mp4s = []
    img_cursor = 0
    elapsed_before = 0.0
    for gi, (grp, (seg_m4a, seg_dur)) in enumerate(zip(slide_groups, seg_wavs), 1):
        concat_txt = work / f"concat_seg{gi}.txt"
        lines = []
        rem_dur = seg_dur
        if gi == 1:
            t_hold = min(22.0, seg_dur * 0.15)
            lines.append(f"file '{title_png}'")
            lines.append(f"duration {t_hold:.3f}")
            rem_dur -= t_hold
        per_slide = rem_dur / max(1, len(grp))
        last_png = title_png
        for si, sl in enumerate(grp):
            im_obj, im_cap = images[img_cursor % len(images)]
            img_cursor += 1
            prog = (elapsed_before + (seg_dur - rem_dur) + si * per_slide) / total_sec
            spk = (gi + si) % 2
            spng = work / f"slide_g{gi}_{si:02d}.png"
            make_content_slide(show, sl, im_obj, im_cap, prog, spk, spng)
            lines.append(f"file '{spng}'")
            lines.append(f"duration {per_slide:.3f}")
            last_png = spng
        lines.append(f"file '{last_png}'")
        concat_txt.write_text("\n".join(lines) + "\n", encoding="utf8")

        seg_mp4 = work / f"seg{gi}.mp4"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-i", str(seg_m4a),
            "-r", "24", "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage",
            "-crf", "24", "-pix_fmt", "yuv420p",
            "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
            "-shortest",
            str(seg_mp4),
        ])
        seg_mp4s.append(seg_mp4)
        elapsed_before += seg_dur + 35.0
        print(f"  rendered video segment {gi}/3 ({seg_dur:.1f}s -> {seg_mp4.stat().st_size/1e6:.1f} MB)", flush=True)

    # Outro 10s title card video
    outro_mp4 = work / "outro.mp4"
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error",
        "-loop", "1", "-i", str(title_png),
        "-i", str(outro_m4a),
        "-r", "24", "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage",
        "-crf", "24", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-shortest",
        str(outro_mp4),
    ])

    # 5. Concatenate full 720p HD Broadcast MP4 (seg1 + Break1 + seg2 + Break2 + seg3 + Break3 + outro)
    # Re-mux with uniform stream params so timestamps & keyframes are 100% seamless
    parts_list = [
        seg_mp4s[0],
        ADS_DIR / "break_01_beta_720p.mp4",
        seg_mp4s[1],
        ADS_DIR / "break_02_book_720p.mp4",
        seg_mp4s[2],
        ADS_DIR / "break_03_donate_720p.mp4",
        outro_mp4,
    ]
    final_concat = work / "final_concat.txt"
    final_concat.write_text("\n".join(f"file '{p}'" for p in parts_list) + "\n", encoding="utf8")

    archive_mp4 = show["archive_mp4"]
    archive_mp4.parent.mkdir(parents=True, exist_ok=True)
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error",
        "-f", "concat", "-safe", "0", "-i", str(final_concat),
        "-c", "copy", "-movflags", "+faststart",
        str(archive_mp4),
    ])
    print(f"Master HD Video ready: {archive_mp4.name} ({archive_mp4.stat().st_size/1e6:.1f} MB)", flush=True)

    # 6. Upload both master .m4a and HD .mp4 to Supabase Storage
    st_a, vr_a, rng_a = upload_supabase(archive_m4a, show["audio_obj"], "audio/mp4")
    print(f"  Supabase Audio OK ({st_a} / Range {vr_a} {rng_a}): podcasts/{show['audio_obj']}", flush=True)
    st_v, vr_v, rng_v = upload_supabase(archive_mp4, f"video/{show['video_obj']}", "video/mp4")
    print(f"  Supabase Video OK ({st_v} / Range {vr_v} {rng_v}): podcasts/video/{show['video_obj']}", flush=True)

    # Clean work dir
    import shutil
    shutil.rmtree(work, ignore_errors=True)
    return {"id": show["id"], "duration": dur_fmt, "audio_mb": round(archive_m4a.stat().st_size / 1e6, 1), "video_mb": round(archive_mp4.stat().st_size / 1e6, 1)}


SHOWS = [
    {
        "id": "s1-ep24",
        "season": 1,
        "code": "S1 · EP 24",
        "season_label": "SEASON 1 FINALE",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 1 FINALE  ·  EPISODE 24 OF 24",
        "top_right": "SEASON 1 · EPISODE 24 · THE FINAL ASSERTION",
        "title": "The Final Assertion: Measuring Comics Against Comics",
        "subtitle": "Chapter 24 · Autonomous Valuation, Six Native Laws & Bridge to Book Two",
        "book_credit": "From Book One: Panel Profits — The Architecture of Sequential Art Equities",
        "raw_src": Path("/Users/macuser/Downloads/How_Cheap_Comics_Become_Multi-Million_Assets.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_00_PROLOGUE" / "Book_Two_Prologue_The_Emergence_of_Cultural_Equity_FINAL_PUBLICATION.html",
        "chapter_txt": S1_24_ARCHIVE / "S1_EP24_COMICS_TO_COMICS_THE_FINAL_ASSERTION_NOTEBOOKLM.txt",
        "extra_covers": ["action_comics_1.jpg", "detective_comics_27.jpg", "amazing_fantasy_15.jpg", "marvel_comics_1.jpg", "batman_1.jpg", "x_men_1.jpg", "captain_america_comics_1.jpg", "all_star_comics_8.jpg", "amazing_spider_man_1.jpg", "avengers_4.jpg"],
        "archive_m4a": S1_24_ARCHIVE / "The_Four_Color_Vault_S1_Ep24_The_Final_Assertion_Master.m4a",
        "archive_mp4": S1_24_ARCHIVE / "The_Four_Color_Vault_S1_Ep24_The_Final_Assertion_720p.mp4",
        "audio_obj": "s1-ep24-comics-to-comics-the-final-assertion.m4a",
        "video_obj": "s1-ep24.mp4",
    },
    {
        "id": "s2-prologue",
        "season": 2,
        "code": "S2 · PROLOGUE",
        "season_label": "SEASON 2 PROLOGUE",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  PROLOGUE",
        "top_right": "SEASON 2 · PROLOGUE · THE $6 MILLION DIME",
        "title": "The $6 Million Dime: Birth of Cultural Equity",
        "subtitle": "Book Two Prologue · Four Market Pathologies & Persistent Financial Civilization",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/How_Action_Comics_Reached_Six_Million_Dollars.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_00_PROLOGUE" / "Book_Two_Prologue_The_Emergence_of_Cultural_Equity_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "00_BOOK_2_PROLOGUE_THE_EMERGENCE_OF_CULTURAL_EQUITY.txt",
        "extra_covers": ["action_comics_1.jpg", "detective_comics_27.jpg", "amazing_fantasy_15.jpg", "superman_1.jpg", "marvel_comics_1.jpg", "showcase_4.jpg", "x_men_1.jpg", "batman_1.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Prologue_The_Emergence_Of_Cultural_Equity_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Prologue_The_Emergence_Of_Cultural_Equity_720p.mp4",
        "audio_obj": "s2-ep00-the-emergence-of-cultural-equity.m4a",
        "video_obj": "s2-prologue.mp4",
    },
    {
        "id": "s2-ep01",
        "season": 2,
        "code": "S2 · EP 01",
        "season_label": "SEASON 2 · EPISODE 01",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 01",
        "top_right": "SEASON 2 · EPISODE 01 · INSIDE THE VAULT",
        "title": "Inside the Vault: A Comic Book on a Corporate Balance Sheet",
        "subtitle": "Book Two Chapter 1 · Economic Ontology, Asset Boundaries & Persistence",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/How_Vintage_Comics_Become_Financial_Assets.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_01_CHAPTER_01" / "Book_Two_Chapter_01_Economic_Ontology_Asset_Boundaries_and_Persistence_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "01_BOOK_2_CHAPTER_01_ECONOMIC_ONTOLOGY_ASSET_BOUNDARIES_AND_PERSISTENCE.txt",
        "extra_covers": ["action_comics_1.jpg", "batman_1.jpg", "captain_america_comics_1.jpg", "all_star_comics_8.jpg", "amazing_spider_man_1.jpg", "detective_comics_27.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Ep01_What_Is_A_Comic_Book_On_A_Balance_Sheet_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep01_What_Is_A_Comic_Book_On_A_Balance_Sheet_720p.mp4",
        "audio_obj": "s2-ep01-what-is-a-comic-book-on-a-balance-sheet.m4a",
        "video_obj": "s2-ep01.mp4",
    },
    {
        "id": "s2-ep02",
        "season": 2,
        "code": "S2 · EP 02",
        "season_label": "SEASON 2 · EPISODE 02",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 02",
        "top_right": "SEASON 2 · EPISODE 02 · NINE AGES & GRAVITY WELLS",
        "title": "Nine Ages & Gravity Wells: Financial Constellation Theory",
        "subtitle": "Book Two Chapter 2 · Survival Calendars, Float, Hoards & The CE70 Index",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/The_Wall_Street_Math_Behind_Comic_Books.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_02_CHAPTER_02" / "Book_Two_Chapter_02_The_Asset_Universe_Nine_Ages_and_Financial_Constellation_Theory_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "02_BOOK_2_CHAPTER_02_THE_ASSET_UNIVERSE_NINE_AGES_AND_FINANCIAL_CONSTELLATION_THEORY.txt",
        "extra_covers": ["action_comics_252.jpg", "adventure_comics_247.jpg", "amazing_spider_man_33.jpg", "amazing_spider_man_300.jpg", "batman_251.jpg", "batman_the_dark_knight_returns_1.jpg", "akira_1.jpg", "cerebus_1.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Ep02_The_Asset_Universe_Nine_Ages_And_Constellation_Theory_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep02_The_Asset_Universe_Nine_Ages_And_Constellation_Theory_720p.mp4",
        "audio_obj": "s2-ep02-the-asset-universe-nine-ages-and-constellation-theory.m4a",
        "video_obj": "s2-ep02.mp4",
    },
    {
        "id": "s2-ep03",
        "season": 2,
        "code": "S2 · EP 03",
        "season_label": "SEASON 2 · EPISODE 03",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 03",
        "top_right": "SEASON 2 · EPISODE 03 · THE 12% GRAFFITI TAX",
        "title": "The 12% Graffiti Tax: Hedonic Surfaces & Matrix Pricing",
        "subtitle": "Book Two Chapter 3 · Grade Elasticity, Scarcity Penalties & Thin-Market Appraisal",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/How_Wall_Street_Math_Prices_Comic_Books.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_03_CHAPTER_03" / "Book_Two_Chapter_03_Empirical_Valuation_Hedonic_Surfaces_and_Matrix_Pricing_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "03_BOOK_2_CHAPTER_03_EMPIRICAL_VALUATION_HEDONIC_SURFACES_AND_MATRIX_PRICING.txt",
        "extra_covers": ["amazing_fantasy_15.jpg", "amazing_spider_man_1.jpg", "amazing_spider_man_300.jpg", "batman_1.jpg", "batman_251.jpg", "captain_america_comics_1.jpg", "avengers_4.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Ep03_Empirical_Valuation_Hedonic_Surfaces_And_Matrix_Pricing_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep03_Empirical_Valuation_Hedonic_Surfaces_And_Matrix_Pricing_720p.mp4",
        "audio_obj": "s2-ep03-empirical-valuation-hedonic-surfaces-and-matrix-pricing.m4a",
        "video_obj": "s2-ep03.mp4",
    },
    {
        "id": "s2-ep04",
        "season": 2,
        "code": "S2 · EP 04",
        "season_label": "SEASON 2 · EPISODE 04",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 04",
        "top_right": "SEASON 2 · EPISODE 04 · LOCKED IN THE HOARD",
        "title": "Locked in the Hoard: Thin Float, Order Books & Circuit Breakers",
        "subtitle": "Book Two Chapter 4 · Kyle's Lambda, Block Crosses & Multilateral Clearing",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/Building_a_Stock_Exchange_for_Comic_Books.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_04_CHAPTER_04" / "Book_Two_Chapter_04_Scarcity_Hoard_Lockup_Market_Microstructure_and_Order_Books_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "04_BOOK_2_CHAPTER_04_SCARCITY_HOARD_LOCKUP_MARKET_MICROSTRUCTURE_AND_ORDER_BOOKS.txt",
        "extra_covers": ["avengers_4.jpg", "action_comics_1.jpg", "batman_1.jpg", "amazing_spider_man_1.jpg", "all_star_comics_8.jpg", "captain_america_comics_1.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Ep04_Scarcity_Hoard_Lockup_Market_Microstructure_And_Order_Books_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep04_Scarcity_Hoard_Lockup_Market_Microstructure_And_Order_Books_720p.mp4",
        "audio_obj": "s2-ep04-scarcity-hoard-lockup-market-microstructure-and-order-books.m4a",
        "video_obj": "s2-ep04.mp4",
    },
    {
        "id": "s2-ep05",
        "season": 2,
        "code": "S2 · EP 05",
        "season_label": "SEASON 2 · EPISODE 05",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 05",
        "top_right": "SEASON 2 · EPISODE 05 · AUCTION FEVER & SUPPLY CLIFF",
        "title": "Auction Fever & The $124 Trillion Supply Cliff",
        "subtitle": "Book Two Chapter 5 · Prospect Theory, Loss Aversion & Generational Estates",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/Why_Human_Psychology_Rules_Collectible_Markets.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_05_CHAPTER_05" / "Book_Two_Chapter_05_Human_Capital_Trader_Psychology_and_Generational_Economics_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "05_BOOK_2_CHAPTER_05_HUMAN_CAPITAL_TRADER_PSYCHOLOGY_AND_GENERATIONAL_ECONOMICS.txt",
        "extra_covers": ["batman_the_dark_knight_returns_1.jpg", "amazing_spider_man_300.jpg", "action_comics_1.jpg", "amazing_fantasy_15.jpg", "avengers_4.jpg", "akira_1.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Ep05_Human_Capital_And_Behavioral_Finance_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep05_Human_Capital_And_Behavioral_Finance_720p.mp4",
        "audio_obj": "s2-ep05-human-capital-and-behavioral-finance.m4a",
        "video_obj": "s2-ep05.mp4",
    },
    {
        "id": "s2-ep06",
        "season": 2,
        "code": "S2 · EP 06",
        "season_label": "SEASON 2 · EPISODE 06",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 06",
        "top_right": "SEASON 2 · EPISODE 06 · WHISPERS, RUMORS & SHOCKWAVES",
        "title": "Whispers, Rumors & Shockwaves: News and Catalyst Physics",
        "subtitle": "Book Two Chapter 6 · Attention Decay, Epidemic Cascades & Overshoot Dynamics",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/The_Physics_of_Comic_Book_Pricing.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_06_CHAPTER_06" / "Book_Two_Chapter_06_News_Catalysts_and_Information_Transmission_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "06_BOOK_2_CHAPTER_06_NEWS_CATALYSTS_AND_INFORMATION_TRANSMISSION.txt",
        "extra_covers": ["amazing_fantasy_15.jpg", "action_comics_1.jpg", "batman_1.jpg", "avengers_4.jpg", "amazing_spider_man_300.jpg", "x_men_1.jpg", "captain_america_comics_1.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Ep06_Whispers_Rumors_And_Shockwaves_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep06_Whispers_Rumors_And_Shockwaves_720p.mp4",
        "audio_obj": "s2-ep06-whispers-rumors-and-shockwaves.m4a",
        "video_obj": "s2-ep06.mp4",
    },
    {
        "id": "s2-ep07",
        "season": 2,
        "code": "S2 · EP 07",
        "season_label": "SEASON 2 · EPISODE 07",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 07",
        "top_right": "SEASON 2 · EPISODE 07 · HEDGING NOSTALGIA",
        "title": "Hedging Nostalgia: Circuit Breakers, Tail Risk & The Waterfall",
        "subtitle": "Book Two Chapter 7 · EVT Tail Risk, Stress Tests, Margin Haircuts & Kelly Sizing",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/Financial_Engineering_for_Rare_Comic_Books.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_07_CHAPTER_07" / "Book_Two_Chapter_07_Risk_Management_Circuit_Breakers_and_Clearinghouse_Solvency_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "07_BOOK_2_CHAPTER_07_RISK_MANAGEMENT_CIRCUIT_BREAKERS_AND_CLEARINGHOUSE_SOLVENCY.txt",
        "extra_covers": ["batman_the_dark_knight_returns_1.jpg", "action_comics_252.jpg", "adventure_comics_247.jpg", "amazing_spider_man_1.jpg", "all_star_comics_8.jpg", "batman_251.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Ep07_Hedging_Nostalgia_Circuit_Breakers_And_Tail_Risk_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep07_Hedging_Nostalgia_Circuit_Breakers_And_Tail_Risk_720p.mp4",
        "audio_obj": "s2-ep07-hedging-nostalgia-circuit-breakers-and-tail-risk.m4a",
        "video_obj": "s2-ep07.mp4",
    },
    {
        "id": "s2-ep08",
        "season": 2,
        "code": "S2 · EP 08",
        "season_label": "SEASON 2 · EPISODE 08",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 08",
        "top_right": "SEASON 2 · EPISODE 08 · INSIDE THE MACHINE",
        "title": "Inside the Machine: How Twenty-Five Firms Move a Crash",
        "subtitle": "Book Two Chapter 8 · Decision Doctrines, Syndicates, Crisis Desks & Capital Adequacy",
        "book_credit": "From Book Two: Panel Profits — The Architecture of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/How_Corporate_Bureaucracy_Triggers_Market_Crashes.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_08_CHAPTER_08" / "Book_Two_Chapter_08_The_Twenty_Five_Institutional_Firms_and_Market_Civilization_FINAL_PUBLICATION.html",
        "chapter_txt": CANON / "BOOK_2_FINISHED" / "08_BOOK_2_CHAPTER_08_THE_TWENTY_FIVE_INSTITUTIONAL_FIRMS_AND_MARKET_CIVILIZATION.txt",
        "extra_covers": ["action_comics_1.jpg", "detective_comics_27.jpg", "amazing_spider_man_33.jpg", "akira_1.jpg", "cerebus_1.jpg", "batman_2011_1.jpg"],
        "archive_m4a": S2_ARCHIVE / "S2_Ep08_Inside_The_Machine_Twenty_Five_Firms_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep08_Inside_The_Machine_Twenty_Five_Firms_720p.mp4",
        "audio_obj": "s2-ep08-inside-the-machine-twenty-five-firms.m4a",
        "video_obj": "s2-ep08.mp4",
    },
]


if __name__ == "__main__":
    targets = sys.argv[1:] if len(sys.argv) > 1 else [s["id"] for s in SHOWS]
    results = []
    for s in SHOWS:
        if s["id"] in targets:
            res = produce_episode(s)
            results.append(res)
    out_manifest = APP_ROOT / "scripts" / "s2_broadcast_manifest.json"
    prev = json.loads(out_manifest.read_text()) if out_manifest.exists() else {}
    for r in results:
        prev[r["id"]] = r
    out_manifest.write_text(json.dumps(prev, indent=2))
    print("\nDONE! Manifest updated:", json.dumps(results, indent=2))
