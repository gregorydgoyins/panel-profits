#!/usr/bin/env python3
"""Native 1080p Studio Broadcast Producer for Panel Profits / The Four-Color Vault.

Produces true Season 1-caliber 1080p HD documentary video & broadcast audio masters:
  - Native 1920x1080 resolution (-crf 19) with razor-sharp typography & imagery
  - Audio-synced storyboard (`scripts/storyboards/{id}.json`) driven by exact Whisper
    transcripts: real documentary photos of people/places/objects, Season 2 studio
    booth candids, publication-grade MathML Equation Breakdown cards (with ALL-CAPS
    Greek names ETA/KAPPA/LAMBDA and cross-episode origin/recall tags), and specific
    comic covers/book plates ONLY when actually discussed — every card carrying a full
    accurate book-grade description underneath.
  - TRUE LIVE AUDIO-REACTIVE MOVING VU METERS (12fps -> 24fps) + active speaker
    tracking (Marcus Vance vs. Dr. Elena Rostovo) + live word-highlighted captions
    driven by exact Whisper word timestamps + smooth progress bar.
  - Official 25s Panel Profits intro theme, 3 native 1080p studio CTA commercial breaks
    (/beta, /book Season-matched, /donate) spliced at natural speech pauses, and 10s
    outro theme swell.
  - Uploads master .m4a and 1080p .mp4 to Supabase Storage and verifies HTTP 206.
"""
import base64
import concurrent.futures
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
import textwrap
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
ROOT = Path("/Users/macuser/Documents/anti gravity panel profits")
APP_ROOT = ROOT / "panel-profits"
BOOK_BUILDER = ROOT / "book_builder"
CANON = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY")
PUB_ED = Path("/Users/macuser/Desktop/PANEL_PROFITS_PUBLICATION_EDITION")
THEME_S1_WAV = CANON / "THEME_MUSIC" / "SEASON_1_THEME_MUSIC.wav"
THEME_S2_WAV = CANON / "THEME_MUSIC" / "SEASON_2_THEME_MUSIC.wav"
ADS_DIR = CANON / "COMMERCIAL_BREAKS_AND_CUES" / "BROADCAST_MASTERS"
MIDPOINT_COMMERCIAL_MP4 = CANON / "CBSE_OFFICIAL_MARKETING_ASSETS" / "01_CBSE_30s_Cinematic_Trading_Floor_Opener.mp4"
COVERS_DIR = APP_ROOT / "public" / "covers"
BRAND_DIR = APP_ROOT / "public" / "brand"
TX_DIR = APP_ROOT / "scripts" / "transcripts"
SB_DIR = APP_ROOT / "scripts" / "storyboards"
BOOK2_COVER = CANON / "CBSE_OFFICIAL_MARKETING_ASSETS" / "panel-profits-book-two-cover-centered.jpg"
BOOK1_COVER = APP_ROOT / "public" / "audio" / "podcasts" / "art" / "master_podcast_hero.png"
S2_CANDID_BOOTH = BRAND_DIR / "season2-booth-dialogue.jpg"
S2_CANDID_BOOK = BRAND_DIR / "season2-holding-book.jpg"
S2_ARCHIVE = CANON / "SEASON_2_THE_PERSISTENT_FINANCIAL_CIVILIZATION"
S1_24_ARCHIVE = CANON / "SEASON_1_FINALE_EPISODE_24_NOTEBOOKLM"

sys.path.insert(0, str(BOOK_BUILDER))

W, H = 1920, 1080
TOP_H = 870
BAR_H = H - TOP_H  # 210px lower host + live VU + live synced captions + progress bar

NAVY = (14, 26, 48)
NAVY_DARK = (9, 17, 33)
CARD_BG = (19, 32, 56)
GOLD = (216, 180, 90)
GOLD_BRIGHT = (242, 204, 108)
RED = (198, 52, 52)
GREEN = (74, 212, 138)
WHITE = (244, 247, 252)
MUTED = (176, 190, 210)
DIM = (122, 138, 164)

ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
SUPA_URL = ENV["NEXT_PUBLIC_SUPABASE_URL"]
SUPA_KEY = ENV["SUPABASE_SERVICE_ROLE_KEY"]

_FONT_CACHE = {}


def load_font(size: int, style: str = "regular"):
    """Load crisp Helvetica Neue (light / regular / bold) on macOS."""
    key = (size, style)
    if key in _FONT_CACHE:
        return _FONT_CACHE[key]
    p = "/System/Library/Fonts/HelveticaNeue.ttc"
    # macOS HelveticaNeue.ttc indices: 0=Regular, 1=Bold, 7=Light, 10=Medium
    idx_map = {"regular": 0, "bold": 1, "light": 7, "medium": 10}
    idx = idx_map.get(style, 0)
    f = None
    if os.path.exists(p):
        try:
            f = ImageFont.truetype(p, size, index=idx)
        except Exception:
            try:
                f = ImageFont.truetype(p, size, index=1 if style == "bold" else 0)
            except Exception:
                pass
    if f is None:
        f = ImageFont.load_default()
    _FONT_CACHE[key] = f
    return f


def circle_avatar(path: Path, size: int = 86, active: bool = False) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    im = ImageOps.fit(im, (size, size), method=Image.Resampling.LANCZOS, centering=(0.5, 0.22))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    pad = 5
    out = Image.new("RGBA", (size + pad * 2, size + pad * 2), (0, 0, 0, 0))
    border_col = GOLD_BRIGHT if active else (72, 88, 114)
    ImageDraw.Draw(out).ellipse((0, 0, size + pad * 2 - 1, size + pad * 2 - 1), fill=border_col + (255,))
    if not active:
        # Subtle dim on inactive speaker portrait (matches Season 1)
        im_rgb = Image.blend(im.convert("RGB"), Image.new("RGB", (size, size), NAVY_DARK), 0.38).convert("RGBA")
        out.paste(im_rgb, (pad, pad), mask)
    else:
        out.paste(im, (pad, pad), mask)
    return out


def draw_top_header(img: Image.Image, ep_header: str):
    draw = ImageDraw.Draw(img)
    f_hdr = load_font(22, "bold")
    f_hdr_r = load_font(20, "regular")
    draw.rectangle([0, 0, W, 62], fill=NAVY_DARK)
    draw.text((44, 18), "THE FOUR-COLOR VAULT  ·  PANEL PROFITS", fill=GOLD, font=f_hdr)
    rw = draw.textlength(ep_header, font=f_hdr_r)
    draw.text((W - 44 - rw, 19), ep_header, fill=MUTED, font=f_hdr_r)
    draw.rectangle([0, 62, W, 66], fill=GOLD)


def make_title_top_canvas(show: dict, out_png: Path):
    """Render 1920x870 top canvas for the Title Card (dead-centered Book Cover + exact full author name)."""
    img = Image.new("RGB", (W, TOP_H), NAVY)
    draw_top_header(img, show["top_right"])
    draw = ImageDraw.Draw(img)

    f_kick = load_font(22, "bold")
    f_title = load_font(62, "light")
    f_sub = load_font(29, "regular")
    f_book = load_font(24, "bold")
    f_meta = load_font(23, "regular")

    # Gold vertical bar + kicker
    draw.rectangle([118, 174, 130, 204], fill=GOLD)
    draw.text((148, 176), show["kicker"], fill=GOLD, font=f_kick)

    # Title
    y = 236
    for line in textwrap.wrap(show["title"], width=28)[:3]:
        draw.text((118, y), line, fill=WHITE, font=f_title)
        y += 74

    # Crimson rule
    y += 14
    draw.rectangle([118, y, 404, y + 6], fill=RED)
    y += 38

    # Subtitle
    for line in textwrap.wrap(show["subtitle"], width=52)[:3]:
        draw.text((118, y), line, fill=MUTED, font=f_sub)
        y += 40

    y += 36
    for line in textwrap.wrap(show["book_credit"], width=58)[:2]:
        draw.text((118, y), line, fill=GOLD, font=f_book)
        y += 34
    draw.text((118, y + 8), "By Gregory D. Goyins  ·  Hosted by Marcus Vance & Dr. Elena Rostovo", fill=WHITE, font=f_meta)
    draw.text((118, y + 44), "Panel Profits Application  ·  The Comic Book Stock Exchange Platform", fill=DIM, font=load_font(20, "regular"))

    # Dead-centered Book Cover on right
    cov_path = BOOK1_COVER if show["season"] == 1 else BOOK2_COVER
    if cov_path.exists():
        cov = Image.open(cov_path).convert("RGB")
        cov.thumbnail((480, 670), Image.Resampling.LANCZOS)
        cw, ch = cov.size
        cx = 1300 + (500 - cw) // 2
        cy = 126 + (670 - ch) // 2
        draw.rectangle([cx + 12, cy + 12, cx + cw + 12, cy + ch + 12], fill=(5, 10, 20))
        draw.rectangle([cx - 2, cy - 2, cx + cw + 1, cy + ch + 1], outline=(95, 112, 142), width=2)
        img.paste(cov, (cx, cy))

    img.save(out_png, "PNG")


def render_equation_panel_png(eq_mml: str, eq_id: str, eq_title: str, variables: list[dict], book_label: str, out_png: Path):
    """Use headless Google Chrome native MathML to render a razor-sharp 844x740 Equation Breakdown Card."""
    # Replace Mathematical Script plane-1 entities that lack glyphs in macOS system serif with crisp italic Latin letters
    script_map = {
        "&#x1D4A4;": "I", "&#x1D4A9;": "M", "&#x1D4AE;": "S", "&#x1D49F;": "D",
        "&#x1D4AF;": "T", "&#x1D4B1;": "V", "&#x1D4AA;": "N", "&#x1D4A2;": "G",
        "\U0001d4a4": "I", "\U0001d4a9": "M", "\U0001d4ae": "S", "\U0001d49f": "D",
        "\U0001d4af": "T", "\U0001d4b1": "V", "\U0001d4aa": "N", "\U0001d4a2": "G",
        "\U0001d53c": "E", "\U0001d547": "P", "\U0001d7d9": "1",
    }
    for k, v in script_map.items():
        eq_mml = eq_mml.replace(k, v)
    var_rows_html = []
    for v in variables[:6]:
        sym = html_mod.escape(v.get("symbol", ""))
        meaning = html_mod.escape(v.get("meaning", ""))
        origin = html_mod.escape(v.get("origin", ""))
        origin_html = f'<div class="var-origin">{origin}</div>' if origin else ""
        var_rows_html.append(f"""
        <tr>
          <td class="var-sym">{sym}</td>
          <td class="var-desc">
            <div class="var-meaning">{meaning}</div>
            {origin_html}
          </td>
        </tr>""")

    html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 844px; height: 740px; overflow: hidden;
  background: #0f1d36; color: #f4f7fc;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}}
.card {{
  width: 844px; height: 740px;
  border: 3px solid #d8b45a;
  background: linear-gradient(180deg, #12223f 0%, #0b162b 100%);
  padding: 26px 30px 22px 30px;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.top-badge {{
  display: flex; align-items: center; justify-content: space-between;
  border-bottom: 1px solid rgba(216,180,90,0.35); padding-bottom: 12px;
}}
.eq-num {{
  font-size: 16px; font-weight: 700; letter-spacing: 0.14em; color: #d8b45a; text-transform: uppercase;
}}
.book-pill {{
  font-size: 13px; letter-spacing: 0.08em; color: #9db0cc; text-transform: uppercase;
}}
.eq-title {{
  font-size: 26px; font-weight: 600; color: #ffffff; margin-top: 12px; line-height: 1.2;
}}
.formula-box {{
  margin: 16px 0;
  padding: 22px 20px;
  background: #081122;
  border: 2px solid rgba(216,180,90,0.75);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  min-height: 132px;
  box-shadow: inset 0 0 28px rgba(0,0,0,0.55);
}}
math {{
  font-family: "STIX Two Math", "Cambria Math", "Times New Roman", serif;
  font-size: 31px; color: #f9e6ad;
}}
.vars-hdr {{
  font-size: 14px; font-weight: 700; letter-spacing: 0.15em; color: #d8b45a;
  text-transform: uppercase; margin-bottom: 8px;
}}
table.vars {{
  width: 100%; border-collapse: collapse; flex: 1;
}}
table.vars tr {{
  border-top: 1px solid rgba(176,190,210,0.16);
}}
table.vars td {{
  padding: 8px 6px; vertical-align: top;
}}
.var-sym {{
  width: 210px; font-size: 17px; font-weight: 700; color: #f2cc6c;
  font-family: "Helvetica Neue", Helvetica, sans-serif;
  white-space: nowrap;
}}
.var-meaning {{
  font-size: 16px; color: #e8eef7; line-height: 1.32;
}}
.var-origin {{
  margin-top: 3px; font-size: 13px; color: #76d4a8; font-weight: 500;
  letter-spacing: 0.02em;
}}
.foot {{
  border-top: 1px solid rgba(216,180,90,0.28); padding-top: 10px;
  font-size: 13px; color: #9ab0ce; display: flex; justify-content: space-between;
}}
</style></head>
<body>
  <div class="card">
    <div>
      <div class="top-badge">
        <span class="eq-num">EQUATION {html_mod.escape(eq_id)} · QUANTITATIVE SPECIFICATION</span>
        <span class="book-pill">{html_mod.escape(book_label)}</span>
      </div>
      <div class="eq-title">{html_mod.escape(eq_title)}</div>
      <div class="formula-box">
        <math xmlns="http://www.w3.org/1998/Math/MathML" display="block">{eq_mml}</math>
      </div>
      <div class="vars-hdr">VARIABLE BREAKDOWN &amp; CROSS-EPISODE ORIGINS</div>
      <table class="vars">{''.join(var_rows_html)}</table>
    </div>
    <div class="foot">
      <span>Follow complete derivations in Goyins&rsquo; Book Two</span>
      <span>ComicBookStockExchange.com/book</span>
    </div>
  </div>
</body></html>"""
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf8") as tf:
        tf.write(html_doc)
        html_file = tf.name
    try:
        subprocess.check_call([
            CHROME,
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            "--window-size=844,740",
            f"--screenshot={out_png}",
            f"file://{html_file}",
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        try:
            os.unlink(html_file)
        except OSError:
            pass


def extract_plate_images_by_idx(html_path: Path | None) -> dict[int, Image.Image]:
    out = {}
    if not html_path or not html_path.exists():
        return out
    raw = html_path.read_text(encoding="utf8", errors="ignore")
    for idx, m in enumerate(re.finditer(
        r'<figure class="plate[^"]*"><img[^>]+src="data:image/(?:jpeg|png);base64,([^"]+)"[^>]*>',
        raw,
        flags=re.S,
    )):
        try:
            out[idx] = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert("RGB")
        except Exception:
            pass
    return out


def make_beat_top_canvas(show: dict, beat: dict, eq_map: dict, plate_imgs: dict, out_png: Path, work: Path, beat_idx: int):
    """Render 1920x870 top documentary canvas for one storyboard beat."""
    img = Image.new("RGB", (W, TOP_H), NAVY)
    draw_top_header(img, show["top_right"])
    draw = ImageDraw.Draw(img)

    kind = beat.get("kind", "visual_photo")
    left_x, left_y, left_w = 76, 102, 844

    if kind == "equation_card" and beat.get("eq_id") in eq_map:
        eq_png = work / f"eq_{beat_idx:03d}.png"
        book_lbl = "BOOK TWO · GOYINS" if show["season"] == 2 else "BOOK ONE · GOYINS"
        render_equation_panel_png(
            eq_map[beat["eq_id"]],
            beat["eq_id"],
            beat.get("eq_title") or beat.get("headline", ""),
            beat.get("variables") or [],
            book_lbl,
            eq_png,
        )
        eq_im = Image.open(eq_png).convert("RGB")
        img.paste(eq_im, (left_x, left_y))
    else:
        # Documentary image box (y=102..674, height=572) + rich 3-4 line book-grade caption underneath (y=688..852)
        box_h = 572
        draw.rectangle([left_x, left_y, left_x + left_w, left_y + box_h], fill=CARD_BG, outline=GOLD, width=3)

        pic = None
        if kind == "studio_booth" and S2_CANDID_BOOTH.exists():
            pic = Image.open(S2_CANDID_BOOTH).convert("RGB")
        elif kind == "studio_book" and S2_CANDID_BOOK.exists():
            pic = Image.open(S2_CANDID_BOOK).convert("RGB")
        elif kind == "book_plate" and int(beat.get("plate_idx", -1)) in plate_imgs:
            pic = plate_imgs[int(beat["plate_idx"])].copy()
        elif kind == "comic_cover" and beat.get("cover_file") and (COVERS_DIR / beat["cover_file"]).exists():
            pic = Image.open(COVERS_DIR / beat["cover_file"]).convert("RGB")
        elif beat.get("resolved_image") and Path(beat["resolved_image"]).exists():
            pic = Image.open(beat["resolved_image"]).convert("RGB")
        elif show["season"] == 2 and S2_CANDID_BOOTH.exists():
            pic = Image.open(S2_CANDID_BOOTH).convert("RGB")

        if pic is not None:
            # Fill cleanly for wide photos or fit crisply for portrait covers/plates
            ratio = pic.width / max(1, pic.height)
            inner_w, inner_h = left_w - 22, box_h - 22
            if 1.15 <= ratio <= 1.85:
                pic = ImageOps.fit(pic, (inner_w, inner_h), method=Image.Resampling.LANCZOS)
            else:
                pic.thumbnail((inner_w, inner_h), Image.Resampling.LANCZOS)
            px = left_x + (left_w - pic.width) // 2
            py = left_y + (box_h - pic.height) // 2
            img.paste(pic, (px, py))

        # Full accurate book-grade description underneath card (up to 4 wrapped lines, razor-sharp 20px)
        cap_text = beat.get("caption", "").strip()
        if cap_text:
            f_cap = load_font(20, "regular")
            cy = left_y + box_h + 16
            cap_lines = textwrap.wrap(cap_text, width=82)[:4]
            for cl in cap_lines:
                draw.text((left_x + 2, cy), cl, fill=MUTED, font=f_cap)
                cy += 27

    # Right-hand editorial analysis panel (x=968..1846)
    rx = 968
    f_sec = load_font(21, "bold")
    f_head = load_font(48, "light")
    f_bul = load_font(28, "regular")
    f_ref = load_font(19, "medium")

    draw.rectangle([rx, 134, rx + 10, 162], fill=GOLD)
    draw.text((rx + 26, 136), beat.get("kicker", "KEY ANALYSIS").upper()[:54], fill=GOLD, font=f_sec)

    y = 190
    for line in textwrap.wrap(beat.get("headline", ""), width=30)[:3]:
        draw.text((rx, y), line, fill=WHITE, font=f_head)
        y += 58

    y += 12
    draw.rectangle([rx, y, rx + 260, y + 5], fill=RED)
    y += 38

    bullet_colors = [GOLD, RED, GOLD]
    for bi, bullet in enumerate((beat.get("bullets") or [])[:3]):
        bcol = bullet_colors[bi % len(bullet_colors)]
        draw.rectangle([rx, y + 10, rx + 14, y + 24], fill=bcol)
        lines = textwrap.wrap(bullet, width=48)[:3]
        for li, line in enumerate(lines):
            draw.text((rx + 32, y + li * 37), line, fill=WHITE if bi == 0 else MUTED, font=f_bul)
        y += len(lines) * 37 + 28
        if y > 760:
            break

    # Tasteful bottom-right follow-along book reference (when present)
    bref = beat.get("book_ref", "").strip()
    if bref:
        draw.rectangle([rx, 804, rx + 874, 806], fill=(42, 58, 86))
        draw.text((rx, 816), f"FOLLOW ALONG  ·  {bref}", fill=GOLD, font=f_ref)

    img.save(out_png, "PNG")


def build_mfcc_voiceprint_speakers(
    full_raw_ep: np.ndarray,
    sr: int,
    all_segments: list[dict],
) -> list[dict]:
    """Classify every Whisper speech segment across the ENTIRE episode into Marcus (0) vs. Elena (1)
    using 13-band Mel-Frequency Cepstral Coefficients (vocal tract timbre) anchored by clean F0 pitch.
    Immune to octave-doubling/halving and vocal fry flips."""
    ds = 3
    fs = sr // ds  # 14700 Hz
    x = full_raw_ep.mean(axis=1)[::ds]
    nfft = 1024
    win_n = int(0.032 * fs)
    hop = int(0.020 * fs)
    win = np.hanning(win_n).astype(np.float32)

    def hz2mel(h): return 2595.0 * np.log10(1.0 + h / 700.0)
    def mel2hz(m): return 700.0 * (10.0 ** (m / 2595.0) - 1.0)
    n_mels = 26
    m_pts = np.linspace(hz2mel(80.0), hz2mel(6800.0), n_mels + 2)
    h_pts = mel2hz(m_pts)
    bins = np.floor((nfft + 1) * h_pts / fs).astype(int)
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

    min_lag, max_lag = fs // 320, fs // 72
    seg_vecs, seg_f0s, valid_idxs = [], [], []
    for idx, s in enumerate(all_segments):
        i0 = max(0, int(float(s["start"]) * fs))
        i1 = min(len(x), int(float(s["end"]) * fs))
        if i1 - i0 < win_n:
            continue
        feats, f0s = [], []
        for pos in range(i0, i1 - win_n + 1, hop):
            frame = x[pos:pos + win_n]
            rms = float(np.sqrt(np.mean(frame * frame)))
            if rms < 280.0:
                continue
            frame = frame - float(np.mean(frame))
            spec = np.abs(np.fft.rfft(frame * win, n=nfft)) ** 2
            mel_e = np.log(np.maximum(fb @ spec, 1e-8))
            feats.append(dct_mat @ mel_e)
            ac = np.fft.irfft(spec, n=nfft)[:max_lag + 1]
            if ac[0] > 1e-6:
                ac = ac / ac[0]
                sub = ac[min_lag:max_lag + 1]
                li = int(np.argmax(sub))
                if float(sub[li]) > 0.38:
                    f0s.append(fs / (min_lag + li))
        if feats:
            seg_vecs.append(np.mean(feats, axis=0))
            seg_f0s.append(float(np.median(f0s)) if f0s else 0.0)
            valid_idxs.append(idx)

    out = [dict(s, spk=-1) for s in all_segments]
    if len(seg_vecs) < 6:
        for s in out:
            s["spk"] = 0
        return out

    X = np.array(seg_vecs, dtype=np.float32)
    mu = X.mean(axis=0)
    sd = X.std(axis=0) + 1e-6
    Xn = (X - mu) / sd
    f0_arr = np.array(seg_f0s, dtype=np.float32)

    male_mask = (f0_arr > 75.0) & (f0_arr < 122.0)
    fem_mask = f0_arr > 172.0
    c0 = Xn[male_mask].mean(axis=0) if np.any(male_mask) else Xn[0]
    c1 = Xn[fem_mask].mean(axis=0) if np.any(fem_mask) else Xn[-1]

    for _ in range(20):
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
    m1 = float(np.median(f0_c1)) if len(f0_c1) else 180.0
    if m0 > m1:
        lbl = 1 - lbl
        m0, m1 = m1, m0
    print(f"  Global MFCC Voiceprint Diarization: Marcus med F0={m0:.1f}Hz ({int(np.sum(lbl==0))} turns) | Elena med F0={m1:.1f}Hz ({int(np.sum(lbl==1))} turns)", flush=True)

    for k, orig_idx in enumerate(valid_idxs):
        out[orig_idx]["spk"] = int(lbl[k])

    # Fill any tiny unvoiced segments with nearest previous speaker
    last_s = 0
    for s in out:
        if s["spk"] == -1:
            s["spk"] = last_s
        else:
            last_s = s["spk"]
    return out


def analyze_audio_for_vu(
    mix_arr: np.ndarray,
    sr: int = 44100,
    fps: int = 12,
    labeled_segments: list[dict] | None = None,
    seg_raw_t0: float = 0.0,
    time_offset: float = 0.0,
) -> tuple[np.ndarray, np.ndarray]:
    """Compute per-frame live VU level (0..10 LEDs) from broadcast audio RMS + exact speaker timeline
    from global 13-MFCC vocal-tract diarization."""
    mono_mix = mix_arr.mean(axis=1)
    hop = sr // fps
    n_frames = max(1, int(math.ceil(len(mono_mix) / hop)))

    rms_all = np.zeros(n_frames, dtype=np.float32)
    for i in range(n_frames):
        s0 = i * hop
        seg = mono_mix[s0:s0 + hop]
        if len(seg):
            rms_all[i] = float(np.sqrt(np.mean(seg * seg)))

    p95 = max(float(np.percentile(rms_all, 96)) if len(rms_all) else 4000.0, 1200.0)
    noise_floor = (float(np.percentile(rms_all, 10)) if len(rms_all) else 100.0) + 150.0
    levels = np.zeros(n_frames, dtype=np.float32)
    cur_lvl = 0.0
    for i in range(n_frames):
        norm = max(0.0, min(1.0, (rms_all[i] - noise_floor) / max(1.0, p95 - noise_floor)))
        target = 10.0 * (norm ** 0.56) if norm > 0.01 else 0.0
        cur_lvl = (0.70 * target + 0.30 * cur_lvl) if target > cur_lvl else (0.32 * target + 0.68 * cur_lvl)
        levels[i] = cur_lvl

    speakers = np.full(n_frames, -1, dtype=np.int32)
    if labeled_segments:
        for s in labeled_segments:
            lt0 = float(s["start"]) - seg_raw_t0 + time_offset
            lt1 = float(s["end"]) - seg_raw_t0 + time_offset
            f_start = max(0, int(math.floor(lt0 * fps)))
            f_end = min(n_frames, int(math.ceil(lt1 * fps)))
            if f_end > f_start:
                speakers[f_start:f_end] = int(s["spk"])

    cur_spk = int(labeled_segments[0]["spk"]) if labeled_segments else 0
    for i in range(n_frames):
        if speakers[i] != -1:
            cur_spk = int(speakers[i])
        else:
            speakers[i] = cur_spk

    return levels, speakers


def build_caption_lines(words: list[dict], seg_start_raw: float, seg_end_raw: float, time_offset: float) -> list[dict]:
    """Group Whisper word timestamps into crisp 1-line broadcast captions (<=72 chars) with exact active-word highlight."""
    sub_words = [
        {
            "t0": w["start"] - seg_start_raw + time_offset,
            "t1": w["end"] - seg_start_raw + time_offset,
            "w": w["word"],
        }
        for w in words
        if w["end"] >= seg_start_raw and w["start"] <= seg_end_raw and w["word"].strip()
    ]
    chunks = []
    cur = []
    cur_len = 0
    for item in sub_words:
        wl = len(item["w"]) + (1 if cur else 0)
        gap = (item["t0"] - cur[-1]["t1"]) if cur else 0.0
        if cur and (cur_len + wl > 66 or gap > 0.85 or len(cur) >= 11):
            chunks.append({"t0": cur[0]["t0"], "t1": cur[-1]["t1"], "words": cur})
            cur = [item]
            cur_len = len(item["w"])
        else:
            cur.append(item)
            cur_len += wl
    if cur:
        chunks.append({"t0": cur[0]["t0"], "t1": cur[-1]["t1"], "words": cur})
    return chunks


def render_live_bottom_bar_video(
    arr: np.ndarray,
    sr: int,
    seg_dur: float,
    elapsed_before: float,
    total_sec: float,
    caption_chunks: list[dict],
    out_mp4: Path,
    fps: int = 12,
    labeled_segments: list[dict] | None = None,
    seg_raw_t0: float = 0.0,
    time_offset: float = 0.0,
):
    """Render the live 1920x210 host bar with real bouncing 10-LED VU meters, global MFCC voiceprint
    speaker tracking, exact lead-page host credentials, word-highlighted live captions, and progress bar."""
    levels, speakers = analyze_audio_for_vu(
        arr, sr=sr, fps=fps,
        labeled_segments=labeled_segments, seg_raw_t0=seg_raw_t0, time_offset=time_offset,
    )
    n_frames = int(round(seg_dur * fps))

    av_m_on = circle_avatar(BRAND_DIR / "host-marcus-vance.jpg", 82, active=True)
    av_m_off = circle_avatar(BRAND_DIR / "host-marcus-vance.jpg", 82, active=False)
    av_e_on = circle_avatar(BRAND_DIR / "host-elena-rostovo.jpg", 82, active=True)
    av_e_off = circle_avatar(BRAND_DIR / "host-elena-rostovo.jpg", 82, active=False)

    f_name = load_font(25, "regular")
    f_role = load_font(15, "regular")
    f_cap = load_font(31, "regular")
    f_cap_hi = load_font(31, "bold")

    templates = {}
    for active_spk in (0, 1):
        base = Image.new("RGB", (W, BAR_H), NAVY_DARK)
        d = ImageDraw.Draw(base)
        d.rectangle([0, 0, W, 4], fill=GOLD)
        # Avatars
        m_av = av_m_on if active_spk == 0 else av_m_off
        e_av = av_e_on if active_spk == 1 else av_e_off
        base.paste(m_av, (48, 20), m_av)
        base.paste(e_av, (996, 20), e_av)
        # Exact lead-page credentials (matching /podcasts page word-for-word!)
        d.text((152, 26), "Marcus Vance", fill=WHITE if active_spk == 0 else DIM, font=f_name)
        d.text((152, 60), "Preeminent Market Quant · Senior Desk Analyst", fill=MUTED if active_spk == 0 else (84, 98, 122), font=f_role)
        d.text((152, 80), "Medallion Renaissance", fill=GOLD if active_spk == 0 else (76, 88, 110), font=f_role)

        d.text((1100, 26), "Dr. Elena Rostovo", fill=WHITE if active_spk == 1 else DIM, font=f_name)
        d.text((1100, 60), "Art Conservationist & Art Historian · Tenured Professor", fill=MUTED if active_spk == 1 else (84, 98, 122), font=f_role)
        d.text((1100, 80), "Whitfield University", fill=GOLD if active_spk == 1 else (76, 88, 110), font=f_role)
        # Unlit VU LED slots
        for k in range(10):
            d.rectangle([684 + k * 19, 60, 684 + k * 19 + 12, 72], fill=(38, 50, 72))
            d.rectangle([1684 + k * 19, 60, 1684 + k * 19 + 12, 72], fill=(38, 50, 72))
        # Bottom progress track
        d.rectangle([0, BAR_H - 7, W, BAR_H], fill=(26, 40, 66))
        templates[active_spk] = base

    proc = subprocess.Popen(
        [
            FFMPEG, "-y", "-v", "error",
            "-f", "rawvideo", "-vcodec", "rawvideo",
            "-s", f"{W}x{BAR_H}", "-pix_fmt", "rgb24", "-r", str(fps),
            "-i", "-",
            "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1200k", "-pix_fmt", "yuv420p",
            str(out_mp4),
        ],
        stdin=subprocess.PIPE,
    )

    cap_ptr = 0
    n_caps = len(caption_chunks)
    for fi in range(n_frames):
        t = fi / fps
        li = min(fi, len(levels) - 1)
        lvl = float(levels[li])
        spk = int(speakers[li])
        lit_cnt = int(round(lvl))

        frame = templates[spk].copy()
        d = ImageDraw.Draw(frame)

        x0 = 684 if spk == 0 else 1684
        for k in range(lit_cnt):
            if k < 6:
                col = GOLD_BRIGHT
            elif k < 8:
                col = (242, 168, 64)
            else:
                col = RED
            d.rectangle([x0 + k * 19, 60, x0 + k * 19 + 12, 72], fill=col)

        # Advance caption pointer
        while cap_ptr + 1 < n_caps and caption_chunks[cap_ptr]["t1"] + 0.15 < t:
            cap_ptr += 1
        if cap_ptr < n_caps:
            ch = caption_chunks[cap_ptr]
            if ch["t0"] - 0.10 <= t <= ch["t1"] + 0.35:
                # Render centered caption with active word highlighted in gold (exact Season 1 style!)
                full_str = " ".join(w["w"] for w in ch["words"])
                total_w = d.textlength(full_str, font=f_cap)
                cx = (W - total_w) / 2.0
                cy = 136
                sp_w = d.textlength(" ", font=f_cap)
                for wobj in ch["words"]:
                    w_txt = wobj["w"]
                    is_hi = wobj["t0"] - 0.04 <= t <= wobj["t1"] + 0.08
                    f_use = f_cap_hi if is_hi else f_cap
                    c_use = GOLD_BRIGHT if is_hi else WHITE
                    d.text((cx, cy), w_txt, fill=c_use, font=f_use)
                    cx += d.textlength(w_txt, font=f_use) + sp_w

        # Smooth progress bar
        prog = max(0.0, min(1.0, (elapsed_before + t) / max(1.0, total_sec)))
        pw = int(W * prog)
        if pw > 0:
            d.rectangle([0, BAR_H - 7, pw, BAR_H], fill=GOLD)

        proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg bottom-bar pipe exited with code {rc}")


def has_audio_stream(media_path: Path) -> bool:
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(media_path)], capture_output=True, text=True)
    return bool(re.search(r"Stream #\d+:\d+.*Audio:", r.stderr))


def probe_duration(media_path: Path) -> float:
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(media_path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", r.stderr)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 30.0


def make_broadcast_desk_canvas(show: dict, act_badge: str, out_png: Path):
    """Render a crisp 1920x1080 broadcast studio frame with a dedicated lower waveform console bay."""
    top_png = out_png.with_suffix(".top.png")
    make_title_top_canvas(show, top_png)
    top_img = Image.open(top_png).convert("RGB")
    top_png.unlink(missing_ok=True)

    full = Image.new("RGB", (W, H), NAVY_DARK)
    full.paste(top_img, (0, 0))
    d = ImageDraw.Draw(full)

    # Act indicator pill in top header area
    f_act = load_font(18, "bold")
    aw = d.textlength(act_badge, font=f_act)
    px = (W - aw) // 2 - 18
    d.rounded_rectangle([px, 14, px + aw + 36, 48], radius=6, fill=(24, 42, 74), outline=GOLD, width=2)
    d.text((px + 18, 20), act_badge, fill=GOLD_BRIGHT, font=f_act)

    # Lower broadcast console bar (y = TOP_H .. H)
    d.rectangle([0, TOP_H, W, TOP_H + 4], fill=GOLD)
    av_m = circle_avatar(BRAND_DIR / "host-marcus-vance.jpg", size=82, active=True)
    av_e = circle_avatar(BRAND_DIR / "host-elena-rostovo.jpg", size=82, active=True)
    full.paste(av_m, (48, TOP_H + 18), av_m)
    full.paste(av_e, (W - 48 - av_e.width, TOP_H + 18), av_e)

    f_name = load_font(24, "bold")
    f_role = load_font(16, "regular")
    d.text((152, TOP_H + 22), "Marcus Vance", fill=WHITE, font=f_name)
    d.text((152, TOP_H + 54), "Preeminent Market Quant · Senior Desk Analyst", fill=MUTED, font=f_role)
    d.text((152, TOP_H + 74), "Medallion Renaissance", fill=GOLD, font=f_role)

    ew_name = d.textlength("Dr. Elena Rostovo", font=f_name)
    ew_role1 = d.textlength("Art Conservationist & Art Historian · Tenured Professor", font=f_role)
    ew_role2 = d.textlength("Whitfield University", font=f_role)
    rx = W - 152
    d.text((rx - ew_name, TOP_H + 22), "Dr. Elena Rostovo", fill=WHITE, font=f_name)
    d.text((rx - ew_role1, TOP_H + 54), "Art Conservationist & Art Historian · Tenured Professor", fill=MUTED, font=f_role)
    d.text((rx - ew_role2, TOP_H + 74), "Whitfield University", fill=GOLD, font=f_role)

    # Recessed console waveform bay (y = TOP_H + 112 .. H - 14, x = 48 .. W - 48)
    d.rounded_rectangle([48, TOP_H + 112, W - 48, H - 14], radius=10, fill=(6, 12, 24), outline=(52, 70, 102), width=2)
    full.save(out_png, "PNG")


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
        with urllib.request.urlopen(req, timeout=1800) as r:
            status = r.status
    pub_url = f"{SUPA_URL}/storage/v1/object/public/podcasts/{obj_path}"
    vreq = urllib.request.Request(pub_url, headers={"Range": "bytes=0-1023"})
    with urllib.request.urlopen(vreq, timeout=30) as vr:
        return status, vr.status, vr.headers.get("Content-Range")


def normalize_to_wav(src_audio: Path, dst_wav: Path, sr: int = 44100) -> np.ndarray:
    """Decode and broadcast-normalize (-16 LUFS) an audio file to 44.1kHz stereo WAV."""
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(src_audio),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar", str(sr), "-ac", "2", "-c:a", "pcm_s16le", str(dst_wav),
    ])
    return read_wav_f32(dst_wav)


def render_act_video_with_waveform(bg_png: Path, act_wav: Path, out_mp4: Path):
    """Fast GPU 1080p render: studio canvas + live FFmpeg continuous audio waveform (no block VU meters)."""
    dur = probe_duration(act_wav)
    wf_w, wf_h = W - 120, 74
    wf_x, wf_y = 60, TOP_H + 117
    fc = (
        f"[1:a]showwaves=s={wf_w}x{wf_h}:mode=cline:rate=24:colors=0xD8B45A|0xF2CC6C:scale=sqrt,format=rgba[wf];"
        f"[0:v]fps=24,format=rgba[bg];"
        f"[bg][wf]overlay={wf_x}:{wf_y}:shortest=1,format=yuv420p[v]"
    )
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error",
        "-loop", "1", "-i", str(bg_png),
        "-i", str(act_wav),
        "-filter_complex", fc,
        "-map", "[v]", "-map", "1:a",
        "-t", f"{dur:.3f}",
        "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1800k", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-shortest",
        str(out_mp4),
    ])


def prepare_midpoint_commercial_1080p(
    commercial_mp4: Path,
    theme_arr: np.ndarray,
    sr: int,
    work: Path,
    commercial_audio: Path | None = None,
) -> tuple[Path, np.ndarray]:
    """Scale midpoint commercial to clean 1920x1080 @ 24fps + 44.1kHz stereo audio.
    Uses the commercial's embedded audio track if present; if silent video-only, pairs with
    --commercial-audio or a clean 30s music bed from the season theme."""
    if not commercial_mp4.exists():
        raise FileNotFoundError(f"Midpoint commercial not found: {commercial_mp4}")

    out_mp4 = work / "midpoint_commercial_1080p.mp4"
    comm_wav = work / "midpoint_commercial.wav"
    dur = probe_duration(commercial_mp4)

    if commercial_audio and commercial_audio.exists():
        comm_arr = normalize_to_wav(commercial_audio, comm_wav, sr)
        dur = len(comm_arr) / sr
    elif has_audio_stream(commercial_mp4):
        comm_arr = normalize_to_wav(commercial_mp4, comm_wav, sr)
        dur = len(comm_arr) / sr
    else:
        # Raw 01_CBSE_30s_Cinematic_Trading_Floor_Opener.mp4 is video-only; lay clean season theme bed across its 30s duration
        n_samples = int(round(dur * sr))
        start_idx = min(int(10.0 * sr), max(0, len(theme_arr) - n_samples))
        if len(theme_arr) - start_idx >= n_samples:
            bed = theme_arr[start_idx:start_idx + n_samples].copy()
        else:
            bed = np.tile(theme_arr, (n_samples // len(theme_arr) + 2, 1))[:n_samples].copy()
        t_c = np.arange(len(bed), dtype=np.float32) / sr
        env = np.full(len(bed), 0.72, dtype=np.float32)
        fi = t_c < 0.45
        env[fi] *= (t_c[fi] / 0.45)
        fo = t_c > (dur - 0.55)
        env[fo] *= np.maximum(0.0, (dur - t_c[fo]) / 0.55)
        comm_arr = bed * env[:, None]
        write_wav_f32(comm_wav, comm_arr, sr)

    vf = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=24,format=yuv420p"
    cmd = [FFMPEG, "-y", "-v", "error"]
    if dur > probe_duration(commercial_mp4) + 0.2:
        cmd += ["-stream_loop", "-1"]
    cmd += [
        "-i", str(commercial_mp4),
        "-i", str(comm_wav),
        "-vf", vf,
        "-map", "0:v:0", "-map", "1:a:0",
        "-t", f"{dur:.3f}",
        "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "2800k", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-shortest",
        str(out_mp4),
    ]
    subprocess.check_call(cmd)
    return out_mp4, comm_arr


def assemble_two_part_episode(
    show: dict,
    part1_audio: Path,
    part2_audio: Path,
    out_mp4: Path,
    out_mp3: Path,
    commercial_mp4: Path = MIDPOINT_COMMERCIAL_MP4,
    commercial_audio: Path | None = None,
    skip_upload: bool = True,
) -> dict:
    """Two-Part Broadcast Assembly Sequence (zero automated silence-gap commercial splices):
      1. Intro:   SEASON_1_THEME_MUSIC.wav full volume for 8.0s, then smooth cosine duck under Part_1.
      2. Act I:   Part_1 audio plays cleanly to its end.
      3. Break:   Clean cut into 01_CBSE_30s_Cinematic_Trading_Floor_Opener.mp4 (1080p video + audio).
      4. Stinger: 2.0s stinger of SEASON_1_THEME_MUSIC.wav ducking smoothly into Part_2.
      5. Act II:  Part_2 audio plays cleanly to its end.
      6. Outro:   10.0s swell of SEASON_1_THEME_MUSIC.wav at the end of Part_2 resolving on its final chord.
      Outputs:    1080p master .mp4 + 192k stereo .mp3 audio extract.
    """
    sr = 44100
    ep_id = show["id"]
    work = Path(tempfile.mkdtemp(prefix=f"pp_2part_{ep_id}_"))
    print(f"\n================================================================", flush=True)
    print(f"ASSEMBLING TWO-PART 1080p MASTER: {show['code']} — {show['title']}", flush=True)
    print(f"  Part 1:     {part1_audio.name}", flush=True)
    print(f"  Commercial: {commercial_mp4.name}", flush=True)
    print(f"  Part 2:     {part2_audio.name}", flush=True)
    print(f"================================================================", flush=True)

    try:
        theme_path = THEME_S1_WAV if show.get("season", 1) == 1 else THEME_S2_WAV
        theme = read_wav_f32(theme_path)

        # 1. Decode & loudness-normalize pre-built Part 1 & Part 2 speech files cleanly
        p1_norm = normalize_to_wav(part1_audio, work / "part1_norm.wav", sr)
        p2_norm = normalize_to_wav(part2_audio, work / "part2_norm.wav", sr)

        # 2. ACT I MIX: 8.0s full-volume theme intro -> smooth cosine duck under Part 1 -> Part 1 to clean end
        intro_lead = 8.0
        lead_n = int(intro_lead * sr)
        act1_arr = np.zeros((lead_n + len(p1_norm), 2), dtype=np.float32)
        act1_arr[lead_n:] = p1_norm

        # Theme intro envelope: 0..8.0s full (0.88), 8.0..11.5s cosine duck to 0.14, 11.5..18.5s bed (0.14), 18.5..24.5s fade to 0.0
        n_in = min(int(24.5 * sr), len(theme), len(act1_arr))
        t_in = np.arange(n_in, dtype=np.float32) / sr
        env_in = np.zeros(n_in, dtype=np.float32)
        env_in[t_in < intro_lead] = 0.88
        m1 = (t_in >= intro_lead) & (t_in < intro_lead + 3.5)
        f1 = (t_in[m1] - intro_lead) / 3.5
        env_in[m1] = 0.14 + (0.88 - 0.14) * 0.5 * (1.0 + np.cos(np.pi * f1))
        m2 = (t_in >= intro_lead + 3.5) & (t_in < intro_lead + 10.5)
        env_in[m2] = 0.14
        m3 = (t_in >= intro_lead + 10.5) & (t_in < 24.5)
        f3 = (t_in[m3] - (intro_lead + 10.5)) / max(0.1, 24.5 - (intro_lead + 10.5))
        env_in[m3] = 0.14 * 0.5 * (1.0 + np.cos(np.pi * f3))
        att = t_in < 0.15
        env_in[att] *= (t_in[att] / 0.15)
        act1_arr[:n_in] += theme[:n_in] * env_in[:, None]
        # Clean tail fade at end of Act I before midpoint hard cut
        fo1 = min(int(0.25 * sr), len(act1_arr))
        act1_arr[-fo1:] *= np.linspace(1.0, 0.0, fo1, dtype=np.float32)[:, None]

        act1_wav = work / "act1_mix.wav"
        write_wav_f32(act1_wav, act1_arr, sr)

        # 3. MIDPOINT COMMERCIAL BREAK: 01_CBSE_30s_Cinematic_Trading_Floor_Opener.mp4 (1080p video + audio)
        comm_mp4, comm_arr = prepare_midpoint_commercial_1080p(
            commercial_mp4, theme, sr, work, commercial_audio=commercial_audio
        )
        print(f"  Midpoint break ready: {comm_mp4.name} ({len(comm_arr)/sr:.2f}s)", flush=True)

        # 4. ACT II + RE-ENTRY STINGER + 10s OUTRO FINAL CHORD MIX
        #    - 2.0s stinger of theme at full volume -> smooth duck into Part 2 (2.0..4.5s -> 0.14 -> fade out by 11.0s)
        #    - Part 2 plays cleanly to its end
        #    - Final 10.0s of theme swells cleanly under the last 2.0s of Part 2 and carries 8.0s solo tail resolving on real final chord!
        stinger_lead = 2.0
        stinger_n = int(stinger_lead * sr)
        outro_len_sec = 10.0
        outro_overlap_sec = 2.0
        outro_n = min(int(outro_len_sec * sr), len(theme))
        overlap_n = min(int(outro_overlap_sec * sr), len(p2_norm), outro_n)
        outro_tail_n = outro_n - overlap_n

        act2_arr = np.zeros((stinger_n + len(p2_norm) + outro_tail_n, 2), dtype=np.float32)
        act2_arr[stinger_n:stinger_n + len(p2_norm)] = p2_norm

        # Re-entry stinger envelope (0..2.0s full 0.85 -> 2.0..4.5s duck to 0.14 -> 4.5..7.5s bed -> 7.5..11.0s fade to 0)
        n_st = min(int(11.0 * sr), len(theme), len(act2_arr))
        t_st = np.arange(n_st, dtype=np.float32) / sr
        env_st = np.zeros(n_st, dtype=np.float32)
        env_st[t_st < stinger_lead] = 0.85
        sm1 = (t_st >= stinger_lead) & (t_st < stinger_lead + 2.5)
        sf1 = (t_st[sm1] - stinger_lead) / 2.5
        env_st[sm1] = 0.14 + (0.85 - 0.14) * 0.5 * (1.0 + np.cos(np.pi * sf1))
        sm2 = (t_st >= stinger_lead + 2.5) & (t_st < stinger_lead + 5.5)
        env_st[sm2] = 0.14
        sm3 = (t_st >= stinger_lead + 5.5) & (t_st < 11.0)
        sf3 = (t_st[sm3] - (stinger_lead + 5.5)) / max(0.1, 11.0 - (stinger_lead + 5.5))
        env_st[sm3] = 0.14 * 0.5 * (1.0 + np.cos(np.pi * sf3))
        satt = t_st < 0.08
        env_st[satt] *= (t_st[satt] / 0.08)
        act2_arr[:n_st] += theme[:n_st] * env_st[:, None]

        # 10-second outro swell resolving on the real final chord of SEASON_1_THEME_MUSIC.wav
        outro_src = theme[-outro_n:].copy()
        ot = np.arange(outro_n, dtype=np.float32) / sr
        oenv = np.full(outro_n, 0.78, dtype=np.float32)
        ofi = ot < 2.5
        oenv[ofi] = 0.78 * 0.5 * (1.0 - np.cos(np.pi * (ot[ofi] / 2.5)))
        ofo = ot > (outro_n / sr - 0.35)
        oenv[ofo] *= np.maximum(0.0, ((outro_n / sr) - ot[ofo]) / 0.35)
        act2_arr[-outro_n:] += outro_src * oenv[:, None]

        act2_wav = work / "act2_mix.wav"
        write_wav_f32(act2_wav, act2_arr, sr)

        # 5. EXPORT MASTER .MP3 AUDIO EXTRACT (full combined timeline: Act I + Midpoint Commercial + Act II + Outro)
        full_audio = np.vstack([act1_arr, comm_arr, act2_arr])
        full_wav = work / "full_episode.wav"
        write_wav_f32(full_wav, full_audio, sr)
        out_mp3.parent.mkdir(parents=True, exist_ok=True)
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-i", str(full_wav),
            "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "44100", "-ac", "2",
            str(out_mp3),
        ])
        total_sec = len(full_audio) / sr
        dur_fmt = f"{int(total_sec // 60)}m {int(total_sec % 60):02d}s"
        print(f"  Master MP3 ready:  {out_mp3.name} ({dur_fmt}, {out_mp3.stat().st_size/1e6:.1f} MB)", flush=True)

        # 6. RENDER UPGRADED V2 ACT I & ACT II 1080p VIDEO:
        #    - Intelligent PowerPoint-style slides (data charts, formulas, timelines, verified artifacts — ZERO random BS)
        #    - Vertical behind-the-text illumination light gliding BP 1 -> BP 2 -> BP 3 -> BP 4
        #    - Speaker-split live audio waveforms (Marcus left bay / Elena right bay)
        #    - Pixel-locked fixed-position ASS color-light subtitles (words never move; Goyins always spelled right)
        import broadcast_visual_engine as bve

        cache_dir = CANON / "PODCAST_CONDENSED_PIPELINE" / "transcript_cache"
        title_top = work / "top_title.png"
        make_title_top_canvas(show, title_top)

        print("  Extracting exact word timestamps & curating intelligent visual decks...", flush=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
            f_tx1 = ex.submit(bve.transcribe_words_exact, part1_audio, cache_dir / f"{ep_id}_act1_words.json")
            f_tx2 = ex.submit(bve.transcribe_words_exact, part2_audio, cache_dir / f"{ep_id}_act2_words.json")
            tx1 = f_tx1.result()
            tx2 = f_tx2.result()

        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
            f_dk1 = ex.submit(bve.curate_intelligent_deck, show, "ACT I", tx1, cache_dir / f"{ep_id}_act1_deck.json")
            f_dk2 = ex.submit(bve.curate_intelligent_deck, show, "ACT II", tx2, cache_dir / f"{ep_id}_act2_deck.json")
            deck1 = f_dk1.result()
            deck2 = f_dk2.result()

        act1_mp4 = work / "act1_1080p.mp4"
        act2_mp4 = work / "act2_1080p.mp4"
        bve.render_upgraded_act_1080p(
            show, "ACT I  ·  THE FOUR-COLOR VAULT", act1_arr, p1_norm, sr, intro_lead,
            tx1, deck1, title_top, act1_mp4, work, build_mfcc_voiceprint_speakers, write_wav_f32,
        )
        print(f"  Act I V2 1080p ready: {len(act1_arr)/sr:.1f}s ({act1_mp4.stat().st_size/1e6:.1f} MB)", flush=True)
        bve.render_upgraded_act_1080p(
            show, "ACT II  ·  THE FOUR-COLOR VAULT", act2_arr, p2_norm, sr, stinger_lead,
            tx2, deck2, title_top, act2_mp4, work, build_mfcc_voiceprint_speakers, write_wav_f32,
        )
        print(f"  Act II V2 1080p ready: {len(act2_arr)/sr:.1f}s ({act2_mp4.stat().st_size/1e6:.1f} MB)", flush=True)

        concat_txt = work / "two_part_concat.txt"
        concat_txt.write_text(
            f"file '{act1_mp4}'\nfile '{comm_mp4}'\nfile '{act2_mp4}'\n",
            encoding="utf8",
        )
        out_mp4.parent.mkdir(parents=True, exist_ok=True)
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-c", "copy", "-movflags", "+faststart",
            str(out_mp4),
        ])
        print(f"Master 1080p MP4 ready: {out_mp4.name} ({dur_fmt}, {out_mp4.stat().st_size/1e6:.1f} MB)", flush=True)

        if not skip_upload and show.get("video_obj"):
            st_v, vr_v, rng_v = upload_supabase(out_mp4, f"video/{show['video_obj']}", "video/mp4")
            print(f"  Supabase Video OK ({st_v} / Range {vr_v} {rng_v}): podcasts/video/{show['video_obj']}", flush=True)
            mp3_obj = Path(show.get("audio_obj", f"{ep_id}.mp3")).with_suffix(".mp3").name
            st_a, vr_a, rng_a = upload_supabase(out_mp3, mp3_obj, "audio/mpeg")
            print(f"  Supabase MP3 OK ({st_a} / Range {vr_a} {rng_a}): podcasts/{mp3_obj}", flush=True)

        return {
            "id": ep_id,
            "duration": dur_fmt,
            "mp3_path": str(out_mp3),
            "mp4_path": str(out_mp4),
            "mp3_mb": round(out_mp3.stat().st_size / 1e6, 1),
            "mp4_mb": round(out_mp4.stat().st_size / 1e6, 1),
            "resolution": "1920x1080",
            "timeline": {
                "intro_full_sec": intro_lead,
                "act1_total_sec": round(len(act1_arr) / sr, 2),
                "midpoint_commercial_sec": round(len(comm_arr) / sr, 2),
                "stinger_sec": stinger_lead,
                "act2_plus_outro_sec": round(len(act2_arr) / sr, 2),
                "outro_swell_sec": outro_len_sec,
            },
        }
    finally:
        shutil.rmtree(work, ignore_errors=True)


SHOWS = [
    {
        "id": "s1-ep01",
        "season": 1,
        "code": "S1 · EP 01",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 1 PREMIERE  ·  EPISODE 01 OF 24",
        "top_right": "SEASON 1 · EPISODE 01 · THE VALHALLA OF AMERICAN GODS",
        "title": "The Valhalla of American Gods & The Room Test",
        "subtitle": "Prologue & Chapter 1 · $15M Action #1, Survival Math & Archival Forensics",
        "book_credit": "Book One: Panel Profits — The Architecture of Sequential Art Equities",
        "part1_src": Path("/Users/macuser/Downloads/How_Action_Comics_Hit_15_Million.m4a"),
        "part2_src": Path("/Users/macuser/Downloads/The_Invisible_Fire_Inside_Rare_Comics.m4a"),
        "archive_mp3": CANON / "SEASON_1_REDO_VIDEO_BROADCASTS_1080P" / "The_Four_Color_Vault_S1_Ep01_Master.mp3",
        "archive_mp4": CANON / "SEASON_1_REDO_VIDEO_BROADCASTS_1080P" / "The_Four_Color_Vault_S1_Ep01_1080p.mp4",
        "audio_obj": "s1-ep01-from-newsprint-relics-to-the-room-test.mp3",
        "video_obj": "s1-ep01.mp4",
    },
]


def main():
    import argparse

    parser = argparse.ArgumentParser(
        description="Assemble Two-Part Panel Profits / Four-Color Vault Episode (1080p MP4 + MP3)."
    )
    parser.add_argument("--ep", default="s1-ep01", help="Episode ID (e.g. s1-ep01)")
    parser.add_argument("--season", type=int, default=1, choices=[1, 2], help="Season number (selects theme music)")
    parser.add_argument("--title", default=None, help="Episode title override")
    parser.add_argument("--subtitle", default=None, help="Episode subtitle override")
    parser.add_argument("--part1", type=Path, default=None, help="Pre-built Part 1 (Act I) audio file")
    parser.add_argument("--part2", type=Path, default=None, help="Pre-built Part 2 (Act II) audio file")
    parser.add_argument("--commercial", type=Path, default=MIDPOINT_COMMERCIAL_MP4, help="Midpoint 1080p commercial MP4")
    parser.add_argument("--commercial-audio", type=Path, default=None, help="Optional audio track for midpoint commercial")
    parser.add_argument("--out-mp4", type=Path, default=None, help="Output 1080p master .mp4 path")
    parser.add_argument("--out-mp3", type=Path, default=None, help="Output .mp3 audio extract path")
    parser.add_argument("--upload", action="store_true", help="Upload rendered .mp4 and .mp3 to Supabase Storage")
    args = parser.parse_args()

    by_id = {s["id"]: dict(s) for s in SHOWS}
    if args.ep in by_id:
        show = by_id[args.ep]
    else:
        s_num = args.season
        show = {
            "id": args.ep,
            "season": s_num,
            "code": args.ep.upper().replace("-", " · "),
            "kicker": f"THE FOUR-COLOR VAULT  ·  SEASON {s_num}",
            "top_right": args.ep.upper(),
            "title": args.title or args.ep,
            "subtitle": args.subtitle or f"Season {s_num} Broadcast Master",
            "book_credit": (
                "Book One: Panel Profits — The Architecture of Sequential Art Equities"
                if s_num == 1
                else "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization"
            ),
            "archive_mp3": CANON / "SEASON_1_REDO_VIDEO_BROADCASTS_1080P" / f"The_Four_Color_Vault_{args.ep}_Master.mp3",
            "archive_mp4": CANON / "SEASON_1_REDO_VIDEO_BROADCASTS_1080P" / f"The_Four_Color_Vault_{args.ep}_1080p.mp4",
            "audio_obj": f"{args.ep}.mp3",
            "video_obj": f"{args.ep}.mp4",
        }

    if args.title:
        show["title"] = args.title
    if args.subtitle:
        show["subtitle"] = args.subtitle
    if args.season:
        show["season"] = args.season

    part1 = args.part1 or show.get("part1_src")
    part2 = args.part2 or show.get("part2_src")
    if not part1 or not part2:
        raise SystemExit("ERROR: Provide both --part1 and --part2 audio files.")
    if not part1.exists() or not part2.exists():
        raise FileNotFoundError(f"Missing input audio: part1={part1}, part2={part2}")

    out_mp4 = args.out_mp4 or show["archive_mp4"]
    out_mp3 = args.out_mp3 or show["archive_mp3"]

    res = assemble_two_part_episode(
        show=show,
        part1_audio=part1,
        part2_audio=part2,
        out_mp4=out_mp4,
        out_mp3=out_mp3,
        commercial_mp4=args.commercial,
        commercial_audio=args.commercial_audio,
        skip_upload=not args.upload,
    )
    print("\nDONE! Two-Part Broadcast Master Summary:\n" + json.dumps(res, indent=2), flush=True)


if __name__ == "__main__":
    main()
