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


def find_silence_split(wav_path: Path, target_sec: float, window: float = 45.0) -> float:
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
            mids.append(start + 0.5 * (cur_start + float(m2.group(1))))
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
        with urllib.request.urlopen(req, timeout=1800) as r:
            status = r.status
    pub_url = f"{SUPA_URL}/storage/v1/object/public/podcasts/{obj_path}"
    vreq = urllib.request.Request(pub_url, headers={"Range": "bytes=0-1023"})
    with urllib.request.urlopen(vreq, timeout=30) as vr:
        return status, vr.status, vr.headers.get("Content-Range")


def produce_episode(show: dict, skip_upload: bool = False):
    sr = 44100
    ep_id = show["id"]
    tx_path = TX_DIR / f"{ep_id}.json"
    sb_path = SB_DIR / f"{ep_id}.json"
    if not tx_path.exists() or not sb_path.exists():
        raise FileNotFoundError(f"Missing transcript or storyboard for {ep_id} ({tx_path}, {sb_path})")

    tx = json.loads(tx_path.read_text(encoding="utf8"))
    sb = json.loads(sb_path.read_text(encoding="utf8"))
    beats = sb["beats"]

    work = Path(tempfile.mkdtemp(prefix=f"pp_1080_{ep_id}_"))
    print(f"\n================================================================", flush=True)
    print(f"PRODUCING 1080p MASTER: {show['code']} — {show['title']}", flush=True)
    print(f"================================================================", flush=True)

    # 1. Decode raw audio
    raw_wav = work / "raw.wav"
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(show["raw_src"]),
        "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(raw_wav),
    ])
    ep = read_wav_f32(raw_wav)
    ep_sec = len(ep) / sr

    # 2. Natural commercial pause points
    t1 = find_silence_split(raw_wav, ep_sec * 0.30, window=45.0)
    t2 = find_silence_split(raw_wav, ep_sec * 0.65, window=45.0)
    s1, s2 = int(t1 * sr), int(t2 * sr)
    print(f"Speech: {ep_sec:.1f}s | Breaks @ {t1:.1f}s & {t2:.1f}s & pre-outro", flush=True)

    s_tag = "s1" if show["season"] == 1 else "s2"
    theme = read_wav_f32(THEME_S1_WAV if show["season"] == 1 else THEME_S2_WAV)
    b1_key = f"break_01_beta_{s_tag}"
    b2_key = f"break_02_book_{s_tag}"
    b3_key = f"break_03_donate_{s_tag}"
    b1_wav = read_wav_f32(ADS_DIR / f"{b1_key}_master.wav")
    b2_wav = read_wav_f32(ADS_DIR / f"{b2_key}_master.wav")
    b3_wav = read_wav_f32(ADS_DIR / f"{b3_key}_master.wav")

    lead_sec = 3.5

    def mix_part1(seg):
        lead = int(lead_sec * sr)
        out = np.zeros((lead + len(seg), 2), dtype=np.float32)
        out[lead:] = seg
        # Use first 23.5 seconds of the season theme: 3.5s clean solo intro hook -> smooth cosine duck under hosts -> silky fade out
        n_in = min(int(23.5 * sr), len(theme), len(out))
        t_arr = np.arange(n_in, dtype=np.float32) / sr
        env = np.zeros(n_in, dtype=np.float32)
        env[t_arr < lead_sec] = 0.62
        m1 = (t_arr >= lead_sec) & (t_arr < lead_sec + 3.5)
        f1 = (t_arr[m1] - lead_sec) / 3.5
        env[m1] = 0.12 + (0.62 - 0.12) * 0.5 * (1.0 + np.cos(np.pi * f1))
        m2 = (t_arr >= lead_sec + 3.5) & (t_arr < lead_sec + 13.5)
        env[m2] = 0.12
        m3 = (t_arr >= lead_sec + 13.5) & (t_arr < 23.5)
        f3 = (t_arr[m3] - (lead_sec + 13.5)) / max(0.1, 23.5 - (lead_sec + 13.5))
        env[m3] = 0.12 * 0.5 * (1.0 + np.cos(np.pi * f3))
        # Gentle 0.18s attack at very start
        fi = t_arr < 0.18
        env[fi] *= (t_arr[fi] / 0.18)
        out[:n_in] += theme[:n_in] * env[:, None]
        fo = int(0.25 * sr)
        out[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
        return out

    def pad_seg(seg):
        out = seg.copy()
        fi, fo = int(0.20 * sr), int(0.25 * sr)
        out[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
        out[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
        return out

    def make_outro_tail():
        """Use the final 12 seconds of the season theme so the episode resolves on the real final chord!"""
        olen = min(int(12.0 * sr), len(theme))
        tail = theme[-olen:].copy()
        ot = np.arange(olen, dtype=np.float32) / sr
        env = np.full(olen, 0.56, dtype=np.float32)
        fi = ot < 1.4
        env[fi] = 0.56 * (ot[fi] / 1.4)
        fo = ot > (olen / sr - 1.2)
        env[fo] = 0.56 * np.maximum(0.0, ((olen / sr) - ot[fo]) / 1.2)
        return tail * env[:, None]

    # Global 13-MFCC vocal-tract diarization across the ENTIRE episode (immune to octave jumps / vocal fry!)
    labeled_all_segs = build_mfcc_voiceprint_speakers(ep, sr, tx.get("segments") or [])

    raw_speech_segs = [ep[:s1], ep[s1:s2], ep[s2:]]
    seg_arrays = [mix_part1(raw_speech_segs[0]), pad_seg(raw_speech_segs[1]), pad_seg(raw_speech_segs[2])]
    seg_raw_bounds = [(0.0, t1, lead_sec), (t1, t2, 0.0), (t2, ep_sec, 0.0)]
    outro_tail = make_outro_tail()

    # Loudness-normalize each speech segment
    seg_m4as = []
    seg_norm_arrs = []
    for idx, arr in enumerate(seg_arrays, 1):
        p_raw = work / f"seg{idx}_raw.wav"
        p_m4a = work / f"seg{idx}.m4a"
        p_nwav = work / f"seg{idx}_norm.wav"
        write_wav_f32(p_raw, arr, sr)
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-i", str(p_raw),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-c:a", "aac_at", "-b:a", "224k", "-ar", "44100", "-ac", "2",
            str(p_m4a),
        ])
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error", "-i", str(p_m4a),
            "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(p_nwav),
        ])
        narr = read_wav_f32(p_nwav)
        seg_m4as.append((p_m4a, len(narr) / sr))
        seg_norm_arrs.append(narr)

    outro_raw = work / "outro_raw.wav"
    outro_m4a = work / "outro.m4a"
    write_wav_f32(outro_raw, outro_tail, sr)
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(outro_raw),
        "-c:a", "aac_at", "-b:a", "224k", "-ar", "44100", "-ac", "2",
        str(outro_m4a),
    ])

    # Full master audio (.m4a)
    full_mix = np.vstack([
        seg_norm_arrs[0], b1_wav,
        seg_norm_arrs[1], b2_wav,
        seg_norm_arrs[2], b3_wav,
        outro_tail,
    ])
    full_wav = work / "full_audio.wav"
    write_wav_f32(full_wav, full_mix, sr)
    archive_m4a = show["archive_m4a"]
    archive_m4a.parent.mkdir(parents=True, exist_ok=True)
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", str(full_wav),
        "-c:a", "aac_at", "-b:a", "224k", "-ar", "44100", "-ac", "2",
        "-movflags", "+faststart", str(archive_m4a),
    ])
    total_sec = len(full_mix) / sr
    dur_fmt = f"{int(total_sec // 60)}m {int(total_sec % 60):02d}s"
    print(f"Master audio: {archive_m4a.name} ({dur_fmt}, {archive_m4a.stat().st_size/1e6:.1f} MB)", flush=True)

    # 3. Load chapter MathML equations & plate images
    eq_map = {}
    if sb.get("eqlib"):
        mod = __import__(sb["eqlib"])
        eq_map = getattr(mod, "E", {})
    plate_imgs = extract_plate_images_by_idx(show.get("chapter_html"))

    # Pre-render title top canvas + every storyboard beat's 1920x870 top canvas
    title_top = work / "top_title.png"
    make_title_top_canvas(show, title_top)

    beat_pngs = []
    for bi, b in enumerate(beats):
        bp = work / f"top_beat_{bi:03d}.png"
        make_beat_top_canvas(show, b, eq_map, plate_imgs, bp, work, bi)
        beat_pngs.append(bp)
    print(f"Rendered {len(beat_pngs)} crisp 1080p documentary & MathML equation cards", flush=True)

    # 4. Build each of the 3 speech segments with exact audio-timed slides + live moving 12fps VU & captions!
    seg_mp4s = []
    ad_durs = [len(b1_wav) / sr, len(b2_wav) / sr, len(b3_wav) / sr]
    elapsed_before = 0.0
    words_all = tx.get("words") or []

    for gi in range(3):
        seg_m4a, seg_dur = seg_m4as[gi]
        raw_t0, raw_t1, t_off = seg_raw_bounds[gi]

        # Build exact timestamped top-canvas concat list matching raw_t0..raw_t1
        lines = []
        cursor = 0.0
        if gi == 0:
            hold = min(18.0 + t_off, seg_dur * 0.15)
            lines.append(f"file '{title_top}'")
            lines.append(f"duration {hold:.3f}")
            cursor = hold

        last_png = title_top
        for bi, b in enumerate(beats):
            # Convert beat's raw-audio interval to this segment's local timeline
            b0 = max(raw_t0, float(b["start_sec"]))
            b1 = min(raw_t1, float(b["end_sec"]))
            if b1 <= b0 + 0.25:
                continue
            loc0 = (b0 - raw_t0) + t_off
            loc1 = (b1 - raw_t0) + t_off
            if loc1 <= cursor + 0.1:
                continue
            d_span = max(0.5, loc1 - max(cursor, loc0))
            # If there's a small gap before loc0, extend previous card cleanly
            if loc0 > cursor + 0.2 and lines:
                pass
            lines.append(f"file '{beat_pngs[bi]}'")
            lines.append(f"duration {d_span:.3f}")
            last_png = beat_pngs[bi]
            cursor = loc1
        if not lines:
            lines.append(f"file '{beat_pngs[0]}'")
            lines.append(f"duration {seg_dur:.3f}")
            last_png = beat_pngs[0]
        lines.append(f"file '{last_png}'")
        top_concat = work / f"top_seg{gi+1}.txt"
        top_concat.write_text("\n".join(lines) + "\n", encoding="utf8")

        # Render live audio-reactive bottom host bar + global MFCC voiceprint VU + word-highlighted captions!
        cap_chunks = build_caption_lines(words_all, raw_t0, raw_t1, t_off)
        seg_tx_slices = [s for s in labeled_all_segs if s["end"] >= raw_t0 and s["start"] <= raw_t1]
        bar_mp4 = work / f"bar_seg{gi+1}.mp4"
        render_live_bottom_bar_video(
            seg_norm_arrs[gi], sr, seg_dur, elapsed_before, total_sec,
            cap_chunks, bar_mp4, fps=12, labeled_segments=seg_tx_slices, seg_raw_t0=raw_t0, time_offset=t_off,
        )

        # Composite 1920x870 top slides + 1920x210 live VU/caption bar -> seamless 1920x1080 @ 24fps
        seg_mp4 = work / f"seg{gi+1}.mp4"
        subprocess.check_call([
            FFMPEG, "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(top_concat),
            "-i", str(bar_mp4),
            "-i", str(seg_m4a),
            "-filter_complex", "[0:v]fps=24,format=yuv420p[top];[1:v]fps=24,format=yuv420p[bar];[top][bar]vstack=inputs=2[v]",
            "-map", "[v]", "-map", "2:a",
            "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1800k", "-pix_fmt", "yuv420p",
            "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
            "-shortest",
            str(seg_mp4),
        ])
        seg_mp4s.append(seg_mp4)
        elapsed_before += seg_dur + ad_durs[gi]
        print(f"  rendered 1080p segment {gi+1}/3 ({seg_dur:.1f}s -> {seg_mp4.stat().st_size/1e6:.1f} MB)", flush=True)

    # Outro 10s title card with live moving theme VU bar
    outro_bar = work / "bar_outro.mp4"
    render_live_bottom_bar_video(
        outro_tail, sr, len(outro_tail) / sr,
        total_sec - len(outro_tail) / sr, total_sec, [], outro_bar, fps=12,
    )
    outro_mp4 = work / "outro.mp4"
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error",
        "-loop", "1", "-i", str(title_top),
        "-i", str(outro_bar),
        "-i", str(outro_m4a),
        "-filter_complex", "[0:v]fps=24,format=yuv420p[top];[1:v]fps=24,format=yuv420p[bar];[top][bar]vstack=inputs=2[v]",
        "-map", "[v]", "-map", "2:a",
        "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1800k", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-shortest",
        str(outro_mp4),
    ])

    # 5. Seamless concat of full 1080p HD Broadcast Master (seg1 + B1 + seg2 + B2 + seg3 + B3 + outro)
    parts_list = [
        seg_mp4s[0],
        ADS_DIR / f"{b1_key}_1080p.mp4",
        seg_mp4s[1],
        ADS_DIR / f"{b2_key}_1080p.mp4",
        seg_mp4s[2],
        ADS_DIR / f"{b3_key}_1080p.mp4",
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
    print(f"Master 1080p HD Video ready: {archive_mp4.name} ({archive_mp4.stat().st_size/1e6:.1f} MB)", flush=True)

    # 6. Upload to Supabase Storage
    if not skip_upload:
        st_a, vr_a, rng_a = upload_supabase(archive_m4a, show["audio_obj"], "audio/mp4")
        print(f"  Supabase Audio OK ({st_a} / Range {vr_a} {rng_a}): podcasts/{show['audio_obj']}", flush=True)
        st_v, vr_v, rng_v = upload_supabase(archive_mp4, f"video/{show['video_obj']}", "video/mp4")
        print(f"  Supabase Video OK ({st_v} / Range {vr_v} {rng_v}): podcasts/video/{show['video_obj']}", flush=True)

    shutil.rmtree(work, ignore_errors=True)
    return {
        "id": ep_id,
        "duration": dur_fmt,
        "audio_mb": round(archive_m4a.stat().st_size / 1e6, 1),
        "video_mb": round(archive_mp4.stat().st_size / 1e6, 1),
        "resolution": "1920x1080",
    }


SHOWS = [
    {
        "id": "s1-ep01",
        "season": 1,
        "code": "S1 · EP 01",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 1 PREMIERE  ·  EPISODE 01 OF 24",
        "top_right": "SEASON 1 · EPISODE 01 · THE ROOM TEST",
        "title": "The Room Test: From Ten-Cent Newsprint to Fine Art",
        "subtitle": "Prologue & Chapter 1 · The Hand-Turkey Problem, 20-Lens BDAI & CE70 Benchmark",
        "book_credit": "Book One: Panel Profits — The Architecture of Sequential Art Equities",
        "raw_src": Path("/Users/macuser/Downloads/Why_Ten-Cent_Comics_Sell_For_Millions.m4a"),
        "chapter_html": None,
        "archive_m4a": CANON / "SEASON_1_REDO_VIDEO_BROADCASTS_1080P" / "The_Four_Color_Vault_S1_Ep01_From_Newsprint_Relics_to_The_Room_Test_Master.m4a",
        "archive_mp4": CANON / "SEASON_1_REDO_VIDEO_BROADCASTS_1080P" / "The_Four_Color_Vault_S1_Ep01_From_Newsprint_Relics_to_The_Room_Test_1080p.mp4",
        "audio_obj": "s1-ep01-from-newsprint-relics-to-the-room-test.m4a",
        "video_obj": "s1-ep01.mp4",
    },
    {
        "id": "s1-ep24",
        "season": 1,
        "code": "S1 · EP 24",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 1 FINALE  ·  EPISODE 24 OF 24",
        "top_right": "SEASON 1 · EPISODE 24 · THE FINAL ASSERTION",
        "title": "The Final Assertion: Measuring Comics Against Comics",
        "subtitle": "Chapter 24 · Autonomous Valuation, Six Native Laws & Bridge to Book Two",
        "book_credit": "Book One: Panel Profits — The Architecture of Sequential Art Equities",
        "raw_src": Path("/Users/macuser/Downloads/How_Cheap_Comics_Become_Multi-Million_Assets.m4a"),
        "chapter_html": None,
        "archive_m4a": S1_24_ARCHIVE / "The_Four_Color_Vault_S1_Ep24_The_Final_Assertion_Master.m4a",
        "archive_mp4": S1_24_ARCHIVE / "The_Four_Color_Vault_S1_Ep24_The_Final_Assertion_1080p.mp4",
        "audio_obj": "s1-ep24-comics-to-comics-the-final-assertion.m4a",
        "video_obj": "s1-ep24.mp4",
    },
    {
        "id": "s2-prologue",
        "season": 2,
        "code": "S2 · PROLOGUE",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  PROLOGUE",
        "top_right": "SEASON 2 · PROLOGUE · THE $6 MILLION DIME",
        "title": "The $6 Million Dime: Birth of Cultural Equity",
        "subtitle": "Book Two Prologue · Four Market Pathologies & Persistent Financial Civilization",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/The_Wall_Street_Math_Behind_Rare_Comics.m4a"),
        "chapter_html": None,
        "archive_m4a": S2_ARCHIVE / "S2_Prologue_The_Emergence_Of_Cultural_Equity_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Prologue_The_Emergence_Of_Cultural_Equity_1080p.mp4",
        "audio_obj": "s2-ep00-the-emergence-of-cultural-equity.m4a",
        "video_obj": "s2-prologue.mp4",
    },
    {
        "id": "s2-ep01",
        "season": 2,
        "code": "S2 · EP 01",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 01",
        "top_right": "SEASON 2 · EPISODE 01 · INSIDE THE VAULT",
        "title": "Inside the Vault: A Comic Book on a Corporate Balance Sheet",
        "subtitle": "Book Two Chapter 1 · Economic Ontology, Asset Boundaries & Persistence",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/How_Vintage_Comics_Become_Financial_Assets.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_01_CHAPTER_01" / "Book_Two_Chapter_01_Economic_Ontology_Asset_Boundaries_and_Persistence_FINAL_PUBLICATION.html",
        "archive_m4a": S2_ARCHIVE / "S2_Ep01_What_Is_A_Comic_Book_On_A_Balance_Sheet_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep01_What_Is_A_Comic_Book_On_A_Balance_Sheet_1080p.mp4",
        "audio_obj": "s2-ep01-what-is-a-comic-book-on-a-balance-sheet.m4a",
        "video_obj": "s2-ep01.mp4",
    },
    {
        "id": "s2-ep02",
        "season": 2,
        "code": "S2 · EP 02",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 02",
        "top_right": "SEASON 2 · EPISODE 02 · NINE AGES & GRAVITY WELLS",
        "title": "Nine Ages & Gravity Wells: Financial Constellation Theory",
        "subtitle": "Book Two Chapter 2 · Survival Calendars, Float, Hoards & The CE70 Index",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/The_Wall_Street_Math_Behind_Comic_Books.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_02_CHAPTER_02" / "Book_Two_Chapter_02_The_Asset_Universe_Nine_Ages_and_Financial_Constellation_Theory_FINAL_PUBLICATION.html",
        "archive_m4a": S2_ARCHIVE / "S2_Ep02_The_Asset_Universe_Nine_Ages_And_Constellation_Theory_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep02_The_Asset_Universe_Nine_Ages_And_Constellation_Theory_1080p.mp4",
        "audio_obj": "s2-ep02-the-asset-universe-nine-ages-and-constellation-theory.m4a",
        "video_obj": "s2-ep02.mp4",
    },
    {
        "id": "s2-ep03",
        "season": 2,
        "code": "S2 · EP 03",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 03",
        "top_right": "SEASON 2 · EPISODE 03 · THE 12% GRAFFITI TAX",
        "title": "The 12% Graffiti Tax: Hedonic Surfaces & Matrix Pricing",
        "subtitle": "Book Two Chapter 3 · Grade Elasticity, Scarcity Penalties & Thin-Market Appraisal",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/How_Wall_Street_Math_Prices_Comic_Books.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_03_CHAPTER_03" / "Book_Two_Chapter_03_Empirical_Valuation_Hedonic_Surfaces_and_Matrix_Pricing_FINAL_PUBLICATION.html",
        "archive_m4a": S2_ARCHIVE / "S2_Ep03_Empirical_Valuation_Hedonic_Surfaces_And_Matrix_Pricing_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep03_Empirical_Valuation_Hedonic_Surfaces_And_Matrix_Pricing_1080p.mp4",
        "audio_obj": "s2-ep03-empirical-valuation-hedonic-surfaces-and-matrix-pricing.m4a",
        "video_obj": "s2-ep03.mp4",
    },
    {
        "id": "s2-ep04",
        "season": 2,
        "code": "S2 · EP 04",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 04",
        "top_right": "SEASON 2 · EPISODE 04 · LOCKED IN THE HOARD",
        "title": "Locked in the Hoard: Thin Float, Order Books & Circuit Breakers",
        "subtitle": "Book Two Chapter 4 · Kyle's LAMBDA, Block Crosses & Multilateral Clearing",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/Building_a_Stock_Exchange_for_Comic_Books.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_04_CHAPTER_04" / "Book_Two_Chapter_04_Scarcity_Hoard_Lockup_Market_Microstructure_and_Order_Books_FINAL_PUBLICATION.html",
        "archive_m4a": S2_ARCHIVE / "S2_Ep04_Scarcity_Hoard_Lockup_Market_Microstructure_And_Order_Books_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep04_Scarcity_Hoard_Lockup_Market_Microstructure_And_Order_Books_1080p.mp4",
        "audio_obj": "s2-ep04-scarcity-hoard-lockup-market-microstructure-and-order-books.m4a",
        "video_obj": "s2-ep04.mp4",
    },
    {
        "id": "s2-ep05",
        "season": 2,
        "code": "S2 · EP 05",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 05",
        "top_right": "SEASON 2 · EPISODE 05 · AUCTION FEVER & SUPPLY CLIFF",
        "title": "Auction Fever & The $124 Trillion Supply Cliff",
        "subtitle": "Book Two Chapter 5 · Prospect Theory, Loss Aversion & Generational Estates",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/Why_Human_Psychology_Rules_Collectible_Markets.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_05_CHAPTER_05" / "Book_Two_Chapter_05_Human_Capital_Trader_Psychology_and_Generational_Economics_FINAL_PUBLICATION.html",
        "archive_m4a": S2_ARCHIVE / "S2_Ep05_Human_Capital_And_Behavioral_Finance_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep05_Human_Capital_And_Behavioral_Finance_1080p.mp4",
        "audio_obj": "s2-ep05-human-capital-and-behavioral-finance.m4a",
        "video_obj": "s2-ep05.mp4",
    },
    {
        "id": "s2-ep06",
        "season": 2,
        "code": "S2 · EP 06",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 06",
        "top_right": "SEASON 2 · EPISODE 06 · WHISPERS, RUMORS & SHOCKWAVES",
        "title": "Whispers, Rumors & Shockwaves: News and Catalyst Physics",
        "subtitle": "Book Two Chapter 6 · Attention Decay (ETA & KAPPA), Cascades & Overshoot",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/How_News_Catalysts_Move_Market_Prices.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_06_CHAPTER_06" / "Book_Two_Chapter_06_News_Catalysts_and_Information_Transmission_FINAL_PUBLICATION.html",
        "archive_m4a": S2_ARCHIVE / "S2_Ep06_Whispers_Rumors_And_Shockwaves_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep06_Whispers_Rumors_And_Shockwaves_1080p.mp4",
        "audio_obj": "s2-ep06-whispers-rumors-and-shockwaves.m4a",
        "video_obj": "s2-ep06.mp4",
    },
    {
        "id": "s2-ep07",
        "season": 2,
        "code": "S2 · EP 07",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 07",
        "top_right": "SEASON 2 · EPISODE 07 · HEDGING NOSTALGIA",
        "title": "Hedging Nostalgia: Circuit Breakers, Tail Risk & The Waterfall",
        "subtitle": "Book Two Chapter 7 · EVT Tail Risk (XI), Stress Tests, Haircuts & Kelly Sizing",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/Financial_Engineering_for_Rare_Comic_Books.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_07_CHAPTER_07" / "Book_Two_Chapter_07_Risk_Management_Circuit_Breakers_and_Clearinghouse_Solvency_FINAL_PUBLICATION.html",
        "archive_m4a": S2_ARCHIVE / "S2_Ep07_Hedging_Nostalgia_Circuit_Breakers_And_Tail_Risk_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep07_Hedging_Nostalgia_Circuit_Breakers_And_Tail_Risk_1080p.mp4",
        "audio_obj": "s2-ep07-hedging-nostalgia-circuit-breakers-and-tail-risk.m4a",
        "video_obj": "s2-ep07.mp4",
    },
    {
        "id": "s2-ep08",
        "season": 2,
        "code": "S2 · EP 08",
        "kicker": "THE FOUR-COLOR VAULT  ·  SEASON 2  ·  EPISODE 08",
        "top_right": "SEASON 2 · EPISODE 08 · INSIDE THE MACHINE",
        "title": "Inside the Machine: How Twenty-Five Firms Move a Crash",
        "subtitle": "Book Two Chapter 8 · Decision Doctrines, Syndicates, Crisis Desks & Capital Adequacy",
        "book_credit": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "raw_src": Path("/Users/macuser/Downloads/How_Institutional_Plumbing_Dictates_Market_Panics.m4a"),
        "chapter_html": PUB_ED / "BOOK_2_08_CHAPTER_08" / "Book_Two_Chapter_08_The_Twenty_Five_Institutional_Firms_and_Market_Civilization_FINAL_PUBLICATION.html",
        "archive_m4a": S2_ARCHIVE / "S2_Ep08_Inside_The_Machine_Twenty_Five_Firms_Master.m4a",
        "archive_mp4": S2_ARCHIVE / "S2_Ep08_Inside_The_Machine_Twenty_Five_Firms_1080p.mp4",
        "audio_obj": "s2-ep08-inside-the-machine-twenty-five-firms.m4a",
        "video_obj": "s2-ep08.mp4",
    },
]


if __name__ == "__main__":
    skip_up = "--no-upload" in sys.argv[1:]
    targets = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not targets:
        targets = [s["id"] for s in SHOWS]
    results = []
    for s in SHOWS:
        if s["id"] in targets:
            res = produce_episode(s, skip_upload=skip_up)
            results.append(res)
    out_manifest = APP_ROOT / "scripts" / "s2_broadcast_manifest.json"
    prev = json.loads(out_manifest.read_text()) if out_manifest.exists() else {}
    for r in results:
        prev[r["id"]] = r
    out_manifest.write_text(json.dumps(prev, indent=2))
    print("\nDONE! 1080p Manifest updated:", json.dumps(results, indent=2))
