#!/usr/bin/env python3
"""
PANEL PROFITS & THE FOUR-COLOR VAULT — BROADCAST MOTION ENGINE V6
"MA — THE GUTTER IN MOTION" (Autonomous Creative Director Edition)

Built directly from the filmmaker's Creative Constitution:
  1. STRICT ZERO-REPEAT STORY-PAIRED VISUALS:
       - Hard episode-wide image deduplication: NO image ever bounces back and forth or
         repeats across topics! Every Ping-Pong Phase A / Phase B pair tells a visual story
         (e.g., Action Comics #1 -> Siegel & Shuster; Detective Comics #27 -> Bob Kane vs.
         Bill Finger Split Diptych; Fantastic Four #1 -> Jack Kirby vs. Stan Lee;
         Amazing Fantasy #15 -> Steve Ditko).
       - Supports NEW `split_versus` diptych exhibit cards (two portraits side-by-side).
  2. SPARSE, SURGICAL WORD-BEAT COMIC SPLATS (NOT A BOUNCING FREE-FOR-ALL!):
       - Hand-inked POW!/BOOM!/BAM!/WTF?!/WHAT?! splats (matching the B&W speedline jacket
         aesthetic) fire ONLY on true jaw-dropping / absurd moments (~1 every 2.5–3.5 mins),
         timed to the EXACT Whisper word-end timestamp (+0.08s right after the beat!).
  3. AUTONOMOUS FOURTH-WALL GAGS & DOCUMENTARY INK ANNOTATIONS (fourth_wall_library/):
       - `grandma_smacks_thug`: Chroma-keyed Silver Age Grandma whacks masked mugger off screen + BAM!
       - `credit_hog_sneak`: Chroma-keyed smug promoter sneaking across stage with stolen art boards & crown!
       - `crimson_x_erasure`: Animated 2-stroke hand-inked crimson 'X' violently slashing across
         a portrait (e.g., Bill Finger's portrait as Bob Kane's erasure is explained!).
       - `archival_stamp`: Heavy slanted archival rubber stamp slamming onto the stage
         ("ERASED UNTIL 2015", "SOLD FOR $130", "STOLEN CREDIT", "99.9% GONE").
  4. FULL V4/V5 BROADCAST FOUNDATION:
       - 24fps living Ken Burns camera, 4-color diagonal gutter wipes, Swiss kinetic typography,
         sentence-locked diarization, 3-line spacious OCD copy-edited subtitles (100% word
         retention), 100% subtitle-locked website hover rim-lights, 162px portraits & 24-bar meters.
"""
import argparse
import html as html_mod
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import broadcast_visual_engine_v3 as v3
import broadcast_visual_engine_v4 as v4
import broadcast_motion_engine_v5 as v5
import build_onomatopoeia_1966_library as b66
import fourth_wall_animations as fwa

FFMPEG = v3.FFMPEG
CHROME = v3.CHROME
COVERS_DIR = v3.COVERS_DIR
OPENAI_KEY = v3.OPENAI_KEY
THEME_S1_WAV = v3.THEME_S1_WAV
THEME_S2_WAV = v3.THEME_S2_WAV
FW_LIB = Path(__file__).resolve().parent / "fourth_wall_library"

W, H = 1920, 1080
TOP_H = 696
BAR_H = H - TOP_H  # 384
PANE_W, PANE_H = 902, 602
LEFT_X, RIGHT_X = 44, 974
PANE_Y = 78

CERULEAN = (56, 189, 248)
CRIMSON = (225, 73, 91)
GOLD = (244, 196, 78)


# ==============================================================================
# 1. CHROMA-KEY UTILITY FOR FOURTH-WALL SPRITE LIBRARY
# ==============================================================================
def chroma_key_greenscreen_rgba(src_path: Path, target_h: int = 470) -> Image.Image:
    im = Image.open(src_path).convert("RGB")
    arr = np.array(im, dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    max_rb = np.maximum(r, b)
    g_dom = g - max_rb
    alpha = np.clip((92.0 - g_dom) / 56.0, 0.0, 1.0)
    g_despill = np.minimum(g, max_rb + 6.0)
    out_r = np.clip(r, 0, 255).astype(np.uint8)
    out_g = np.clip(np.where(g_dom > 12.0, g_despill, g), 0, 255).astype(np.uint8)
    out_b = np.clip(b, 0, 255).astype(np.uint8)
    out_a = (alpha * 255.0).astype(np.uint8)
    rgba = Image.fromarray(np.stack([out_r, out_g, out_b, out_a], axis=2), "RGBA")
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    scale = target_h / max(1, rgba.height)
    nw = max(16, int(round(rgba.width * scale)))
    return rgba.resize((nw, target_h), Image.Resampling.LANCZOS)


# ==============================================================================
# 2. SPLIT "VS." DIPTYCH EXHIBIT RENDERER (E.G. BOB KANE VS BILL FINGER)
# ==============================================================================
def render_split_versus_exhibit_png(ex: dict, out_png: Path) -> tuple[Image.Image, Image.Image | None, tuple[int, int, int, int] | None]:
    """Render a side-by-side 902x602 museum diptych showing two opposing figures/works
    (e.g., BOB KANE | BILL FINGER, STAN LEE | JACK KIRBY) cleanly labeled so animated
    crimson 'X' erasure can slash directly across the left or right portrait!"""
    p_l = ex.get("left_resolved_image")
    p_r = ex.get("right_resolved_image")
    if not (p_l and Path(p_l).exists() and p_r and Path(p_r).exists()):
        # Fall back cleanly to whichever image resolved, or standard exhibit card
        if p_l and Path(p_l).exists():
            ex2 = dict(ex, visual_type="archival_photo", resolved_image=p_l, wiki_title=ex.get("left_label", "ARCHIVAL EXHIBIT"))
            return v5.render_exhibit_chrome_card_png(ex2, out_png)
        if p_r and Path(p_r).exists():
            ex2 = dict(ex, visual_type="archival_photo", resolved_image=p_r, wiki_title=ex.get("right_label", "ARCHIVAL EXHIBIT"))
            return v5.render_exhibit_chrome_card_png(ex2, out_png)
        return v5.render_exhibit_chrome_card_png(ex, out_png)

    if not (out_png.exists() and out_png.stat().st_size > 8000):
        uri_l = v3._img_data_uri(Path(p_l))
        uri_r = v3._img_data_uri(Path(p_r))
        title = html_mod.escape(str(ex.get("versus_title") or f"{ex.get('left_label','')} VS. {ex.get('right_label','')}").upper())
        lbl_l = html_mod.escape(str(ex.get("left_label", "")).upper())
        sub_l = html_mod.escape(str(ex.get("left_sub", "")))
        lbl_r = html_mod.escape(str(ex.get("right_label", "")).upper())
        sub_r = html_mod.escape(str(ex.get("right_sub", "")))
        cap = html_mod.escape(str(ex.get("visual_caption", "")))
        html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {PANE_W}px; height: {PANE_H}px; overflow: hidden;
  background: linear-gradient(180deg, #0d1930 0%, #070d1b 100%);
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #f4f7fc;
}}
.card {{
  width: 100%; height: 100%; border-radius: 14px; padding: 16px 22px 14px 22px;
  border: 1.5px solid rgba(244, 196, 78, 0.44);
  display: flex; flex-direction: column; justify-content: space-between;
}}
.ex-title {{
  font-size: 15px; font-weight: 800; letter-spacing: 0.15em; color: #f4c44e;
  border-bottom: 1px solid rgba(244,196,78,0.28); padding-bottom: 8px;
}}
.diptych {{
  flex: 1; display: flex; gap: 18px; margin: 12px 0; position: relative; min-height: 0;
}}
.half {{
  flex: 1; display: flex; flex-direction: column; border-radius: 10px; overflow: hidden;
  background: #040812; border: 1.5px solid rgba(148,163,184,0.28);
}}
.half.left {{ border-color: rgba(56,189,248,0.45); }}
.half.right {{ border-color: rgba(225,73,91,0.50); }}
.pic {{ flex: 1; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #050a15; }}
.pic img {{ width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; }}
.meta {{ padding: 10px 12px; background: rgba(7,12,24,0.94); border-top: 1px solid rgba(148,163,184,0.18); text-align: center; }}
.m-name {{ font-size: 17px; font-weight: 800; letter-spacing: 0.08em; color: #ffffff; }}
.m-sub {{ font-size: 13px; color: #a7b8d0; margin-top: 2px; }}
.vs-badge {{
  position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%) rotate(-6deg);
  background: #e1495b; color: #ffffff; font-size: 18px; font-weight: 900; letter-spacing: 0.10em;
  padding: 6px 12px; border-radius: 6px; border: 3px solid #060912;
  box-shadow: 0 6px 18px rgba(0,0,0,0.8);
}}
.cap {{
  font-size: 15.5px; color: #d1dcf0; line-height: 1.3;
  border-top: 1px solid rgba(140,165,200,0.18); padding-top: 8px;
}}
</style></head><body>
  <div class="card">
    <div class="ex-title">{title}</div>
    <div class="diptych">
      <div class="half left">
        <div class="pic"><img src="{uri_l}" /></div>
        <div class="meta"><div class="m-name">{lbl_l}</div><div class="m-sub">{sub_l}</div></div>
      </div>
      <div class="half right">
        <div class="pic"><img src="{uri_r}" /></div>
        <div class="meta"><div class="m-name">{lbl_r}</div><div class="m-sub">{sub_r}</div></div>
      </div>
      <div class="vs-badge">VS</div>
    </div>
    <div class="cap">{cap}</div>
  </div>
</body></html>"""
        v3._chrome_screenshot(html_doc, PANE_W, PANE_H, out_png)
    return Image.open(out_png).convert("RGB"), None, None


def render_quote_card_png(ex: dict, out_png: Path):
    """Honest typographic pull-quote card used when no relevant real image exists:
    shows the exact phrase the hosts just said (never an unrelated stock image)."""
    if not (out_png.exists() and out_png.stat().st_size > 8000):
        q = html_mod.escape(str(ex.get("quote") or ex.get("what_it_is") or "").strip().upper())[:80]
        sub = html_mod.escape(str(ex.get("what_it_is") or "")[:70])
        fs = 96 if len(q) <= 22 else (78 if len(q) <= 40 else 60)
        html_doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>
* {{ box-sizing:border-box; margin:0; padding:0; }}
html,body {{ width:{PANE_W}px; height:{PANE_H}px; overflow:hidden; background:linear-gradient(160deg,#0d1930,#070d1b);
  font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; color:#f4f7fc; }}
.card {{ width:100%; height:100%; border-radius:14px; padding:26px 34px; border:1.5px solid rgba(244,196,78,.44);
  display:flex; flex-direction:column; justify-content:center; position:relative; }}
.k {{ position:absolute; top:22px; left:34px; font-size:15px; font-weight:800; letter-spacing:.2em; color:#f4c44e; }}
.qm {{ position:absolute; top:40px; left:30px; font-size:220px; line-height:1; color:rgba(225,73,91,.55); font-family:Georgia,serif; }}
.q {{ font-size:{fs}px; font-weight:900; line-height:1.04; letter-spacing:-.01em; color:#fff; padding-left:6px; margin-top:20px;
  text-shadow:6px 6px 0 #e1495b; transform:rotate(-1.5deg); }}
.s {{ position:absolute; bottom:22px; left:34px; font-size:14px; color:#8fa4c4; letter-spacing:.08em; }}
</style></head><body><div class="card"><div class="k">THE HOSTS, ON THE RECORD</div><div class="qm">&ldquo;</div>
<div class="q">{q}</div><div class="s">{sub}</div></div></body></html>"""
        v3._chrome_screenshot(html_doc, PANE_W, PANE_H, out_png)
    return Image.open(out_png).convert("RGB"), None, None


def render_bumper_rgba(label: str, text: str, color_key: str, out_png: Path) -> Image.Image:
    """Series-continuity banner: 'PREVIOUSLY ...' / 'UP NEXT ...' (transparent RGBA)."""
    if out_png.exists() and out_png.stat().st_size > 3000:
        return Image.open(out_png).convert("RGBA")
    col = "#E1495B" if color_key == "crimson" else "#F4C44E"
    bw, bh = 1560, 168
    t_esc = html_mod.escape(text)
    l_esc = html_mod.escape(label)
    fs = 38 if len(text) <= 70 else 31
    html_doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>
* {{ box-sizing:border-box; margin:0; padding:0; }}
html,body {{ width:{bw}px; height:{bh}px; background:transparent; overflow:hidden; display:flex; align-items:center; justify-content:center;
  font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; }}
.b {{ width:{bw-20}px; height:{bh-24}px; display:flex; align-items:center; gap:26px; padding:0 30px;
  background:rgba(6,10,22,.93); border:3px solid {col}; border-radius:14px; box-shadow:0 10px 30px rgba(0,0,0,.65); }}
.l {{ background:{col}; color:#0a0f1c; font-weight:900; font-size:30px; letter-spacing:.14em; padding:12px 22px; border-radius:8px;
  transform:rotate(-2deg); white-space:nowrap; border:3px solid #060912; }}
.t {{ color:#f4f7fc; font-size:{fs}px; font-weight:700; line-height:1.18; }}
</style></head><body><div class="b"><div class="l">{l_esc}</div><div class="t">{t_esc}</div></div></body></html>"""
    v5._chrome_rgba_png(html_doc, bw, bh, out_png)
    return Image.open(out_png).convert("RGBA")


# ==============================================================================
# 3. ARCHIVAL RUBBER STAMP & HAND-DRAWN CRIMSON 'X' ERASURE OVERLAYS
# ==============================================================================
def render_archival_stamp_rgba(text: str, color_key: str, out_png: Path) -> Image.Image:
    if out_png.exists() and out_png.stat().st_size > 3000:
        return Image.open(out_png).convert("RGBA")
    col = "#E1495B" if color_key == "crimson" else ("#F4C44E" if color_key == "gold" else "#38BDF8")
    sw, sh = 560, 180
    fsz = 42 if len(text) <= 14 else 32
    html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{ width: {sw}px; height: {sh}px; background: transparent; display: flex; align-items: center; justify-content: center; overflow: hidden; }}
.stamp {{
  padding: 12px 28px; border: 6px solid {col}; border-radius: 10px;
  color: {col}; font-family: "Impact", "Helvetica Neue", sans-serif;
  font-size: {fsz}px; font-weight: 900; letter-spacing: 0.14em; text-transform: uppercase;
  background: rgba(6, 10, 20, 0.72);
  box-shadow: inset 0 0 0 3px rgba(6,10,20,0.85), 0 8px 24px rgba(0,0,0,0.75);
  transform: rotate(-8deg);
}}
</style></head><body><div class="stamp">{html_mod.escape(text)}</div></body></html>"""
    v5._chrome_rgba_png(html_doc, sw, sh, out_png)
    return Image.open(out_png).convert("RGBA")


def draw_animated_crimson_x(frame_np: np.ndarray, box: tuple[int, int, int, int], progress: float) -> np.ndarray:
    """Draw a violent 2-stroke hand-inked archival crimson 'X' slashing right across a portrait!
      progress 0.00 -> 0.45: Stroke 1 (top-left -> bottom-right)
      progress 0.45 -> 0.90: Stroke 2 (top-right -> bottom-left)
      progress 0.90 -> 1.00: Holds crisp crimson X over the erased portrait."""
    im = Image.fromarray(frame_np, "RGB").convert("RGBA")
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    x0, y0, x1, y1 = box

    # Stroke 1: top-left -> bottom-right
    p1 = min(1.0, progress / 0.44)
    if p1 > 0:
        ex1 = int(x0 + (x1 - x0) * p1)
        ey1 = int(y0 + (y1 - y0) * p1)
        # Thick black outer comic ink keyline + vivid crimson inner brush stroke
        d.line([(x0, y0), (ex1, ey1)], fill=(6, 9, 18, 240), width=26)
        d.line([(x0, y0), (ex1, ey1)], fill=(228, 42, 62, 245), width=16)
        d.line([(x0 + 3, y0 - 2), (ex1 + 3, ey1 - 2)], fill=(255, 110, 120, 170), width=4)

    # Stroke 2: top-right -> bottom-left
    if progress > 0.44:
        p2 = min(1.0, (progress - 0.44) / 0.44)
        ex2 = int(x1 - (x1 - x0) * p2)
        ey2 = int(y0 + (y1 - y0) * p2)
        d.line([(x1, y0), (ex2, ey2)], fill=(6, 9, 18, 240), width=26)
        d.line([(x1, y0), (ex2, ey2)], fill=(228, 42, 62, 245), width=16)
        d.line([(x1 - 3, y0 - 2), (ex2 - 3, ey2 - 2)], fill=(255, 110, 120, 170), width=4)

    out = Image.alpha_composite(im, ov).convert("RGB")
    return np.array(out, dtype=np.uint8)


# ==============================================================================
# 4. AUTONOMOUS CREATIVE DIRECTOR (ZERO-REPEAT VISUALS + SPARSE BEATS + GAGS!)
# ==============================================================================
def curate_autonomous_v6_plan(
    show: dict,
    tx: dict,
    polished_words: list[dict],
    max_audio_sec: float,
    cache_path: Path,
    force: bool = False,
    script_text: str = "",
) -> dict:
    """Autonomous Creative Director pass using GPT-4o:
    - Plans ~12-22 unique Ping-Pong topics (each with 2 DIFFERENT, NON-REPEATED story-paired visuals:
      comic covers, historical artworks, creator portraits, and `split_versus` diptychs!).
    - Plans SPARSE, SURGICAL word-beat comic splats (~1 every 2.5–3.5 min, ONLY on unbelievable moments!).
    - Plans Fourth-Wall Animated Gags & Documentary Ink Annotations (`grandma_smacks_thug`,
      `credit_hog_sneak`, `crimson_x_erasure`, `archival_stamp`) synced directly to exact Whisper words!"""
    if cache_path.exists() and not force:
        return json.loads(cache_path.read_text(encoding="utf8"))

    dur = min(float(tx["duration_sec"]), max_audio_sec)
    avail_covers = v3.list_available_covers()

    # Build word-timestamped transcript chunks (~10 min each so GPT-4o sees exact punchline seconds!)
    chunk_span = 660.0
    n_chunks = max(1, int(math.ceil(dur / chunk_span)))
    all_topics, all_stingers, all_gags = [], [], []
    already_used_subjects = []

    for ci in range(n_chunks):
        t_lo = (4.0 if dur <= 190.0 else 8.0) if ci == 0 else ci * chunk_span
        t_hi = min(dur, (ci + 1) * chunk_span)
        if t_hi - t_lo < 25.0:
            continue

        # Format compact word-timed sentences so GPT-4o can nail exact word beats!
        c_words = [w for w in polished_words if t_lo - 4.0 <= float(w["start"]) <= t_hi + 4.0]
        lines = []
        cur = []
        for w in c_words:
            cur.append(f"{float(w['start']):.1f}:{w['word']}")
            if len(cur) >= 18 or re.search(r"[.?!][\"']?$", w["word"]):
                lines.append(" ".join(cur))
                cur = []
        if cur:
            lines.append(" ".join(cur))
        tx_blob = "\n".join(lines)
        if len(tx_blob) > 40000:
            tx_blob = tx_blob[:40000]

        span = t_hi - t_lo
        is_pilot = dur <= 190.0
        if is_pilot:
            n_topics = 4
            n_stingers = 3
            n_gags = 6
            min_splat_spacing_txt = "20 seconds"
        else:
            n_topics = max(3, min(7, int(round(span / 120.0))))
            n_stingers = max(2, min(4, int(round(span / 170.0))))  # SPARSE: ~1 every 2.5-3 minutes!
            n_gags = max(4, min(9, int(round(span / 80.0))))
            min_splat_spacing_txt = "60 seconds"

        prompt = f"""You are the Autonomous Creative Director for "The Four-Color Vault" (V6 — The Gutter in Motion), crafting a living graphic-novel documentary from the exact podcast transcript below.

EPISODE: {show['code']} — {show['title']} (Chunk {ci+1}/{n_chunks}: {t_lo:.1f}s to {t_hi:.1f}s)
ALREADY USED VISUAL SUBJECTS IN EARLIER CHUNKS (DO NOT REUSE ANY OF THESE!): {already_used_subjects}

GROUNDING RULE (HIGHEST PRIORITY): Everything you plan MUST come from what the hosts ACTUALLY SAY in the transcript below. Do NOT import stories from the examples in this prompt (they are style examples ONLY, e.g. do not mention Superman, Siegel, Shuster, $130, $10 a page, Bill Finger unless those words are literally spoken in this transcript). Topic headlines/bullets/captions must paraphrase the spoken content. Every splat and gag `t_sec` must sit on a word that is really spoken at that timestamp, matching what is said (e.g. a joke, a shock, a named thing). A `crimson_x_erasure` may ONLY be used if the hosts explicitly say a person was erased/stolen from; otherwise do not use it. If the audio is about markets/math/the hosts' banter, use comic covers or portraits of things actually named (e.g. Wall Street, Rembrandt, photography, trading) and fun reactions like "WHAT?!", "ZOWIE!", "TOUCHE!", "KER-PLOP!".

IMAGE RELEVANCE RULE (USER-MANDATED): every image must visibly illustrate the SPECIFIC thing the hosts are naming during that topic's time window (e.g. when they say "brush strokes of Rembrandt" show a Rembrandt painting; "1863 photography" -> a period photograph; "high-frequency trading" -> a trading floor/terminal; "conservation gloves" -> conservation work). NEVER show a generic stock photo (e.g. a Wall Street building) unless the hosts are literally talking about that building. Give `what_it_is` (a plain factual name of the picture, e.g. "Rembrandt, The Night Watch (1642)") and `spoken_anchor` (an EXACT 2-6 word phrase copied verbatim from the transcript that the image illustrates). Never claim a relationship the image does not show. Spread annotations (splats, gags, animations) EVENLY across the whole time window, roughly one every 12-20 seconds, and the LAST topic's end_sec MUST equal the window end. Use `comic_cover` ONLY when that specific comic is actually named in the window; otherwise use a real-world image. Disambiguate pop-culture references to the exact article (e.g. "The Matrix" the film, not the math concept, when they say matrix code falling). Do not use `data_chart` unless real numbers are spoken. Prefer SPECIFIC Wikipedia article titles of artworks, people, objects or events (e.g. "The Night Watch", "Rembrandt", "Timothy H. O'Sullivan", "New York Stock Exchange trading floor", "Black–Scholes model").

DIRECTIVE 1 — {n_topics} STORY-PAIRED PING-PONG TOPICS (ZERO REPEATED IMAGES!):
- Cover continuously from {t_lo:.1f}s to {t_hi:.1f}s with ZERO gaps.
- Each Topic has TWO DIFFERENT, STORY-LINKED VISUALS (`exhibit_1` on RIGHT during Phase A; `exhibit_2` on LEFT during Phase B Ping-Pong Flip):
  * NEVER reuse the same photo, person, or comic cover across ANY two exhibits in this chunk or earlier chunks!
  * Pair them like a graphic-novel storyteller:
    - Example Superman: `exhibit_1` = `comic_cover` (`action_comics_1.jpg`) -> `exhibit_2` = `archival_photo` (`Jerry Siegel` or `Superman #1` `superman_1.jpg`).
    - Example Batman / Bob Kane vs. Bill Finger: `exhibit_1` = `comic_cover` (`detective_comics_27.jpg`) -> `exhibit_2` = `split_versus` (`left_label: "Bob Kane"`, `left_wiki: ["Bob Kane"]`, `right_label: "Bill Finger"`, `right_wiki: ["Bill Finger"]`)!
    - Example Marvel / Stan Lee vs. Jack Kirby: `exhibit_1` = `comic_cover` (`fantastic_four_1.jpg` or `captain_america_comics_1.jpg`) -> `exhibit_2` = `split_versus` (`left_label: "Jack Kirby"`, `left_wiki: ["Jack Kirby"]`, `right_label: "Stan Lee"`, `right_wiki: ["Stan Lee"]`)!
    - Example Spider-Man: `exhibit_1` = `comic_cover` (`amazing_fantasy_15.jpg` or `amazing_spider_man_1.jpg`) -> `exhibit_2` = `archival_photo` (`Steve Ditko`).
    - Example Dark Knight / Whipped Peter: `exhibit_1` = `comic_cover` (`batman_the_dark_knight_returns_1.jpg`) -> `exhibit_2` = `archival_photo` (`Gordon (slave)` or `Frank Miller`).
    - Example Roy Lichtenstein vs. Romance Comics: `exhibit_1` = `comic_cover` (`young_romance_1.jpg`) -> `exhibit_2` = `archival_photo` (`Roy Lichtenstein`).
    - Example New Gods / Global Comics: `all_star_superman_1.jpg`, `ultimate_fallout_4.jpg`, `ms_marvel_1.jpg`, `Maus`, `Barefoot Gen`, `Watchmen` (`watchmen_1.jpg`).
- Exact verified local comic cover filenames available: {", ".join(avail_covers)}.

DIRECTIVE 2 — ONLY {n_stingers} SPARSE, SURGICAL 1966 BATMAN ONOMATOPOEIA SPLATS (NOT A BOUNCING FREE-FOR-ALL!):
- Place ONLY on genuinely unbelievable, shocking, or hilarious jaw-drop punchlines!
- Set `t_sec` to the EXACT second RIGHT AFTER the punchline word ends (from the word timestamps below!) so it hits ON BEAT / RIGHT AFTER THE BEAT!
- Choose from our 1966 Batman Sitcom Onomatopoeia Library (match the WORD to the moment: SWOOSH!/ZOOM! for speed, SPLAT! for something squashed, BOING! for bounce/jokes, KABOOM!/BOOM! for explosions, ZLONK!/KLONK! for dumb mistakes, GULP!/GASP! for dread): {", ".join(b66.BATMAN66_PRESETS.keys())} (leave `sub` empty unless a number/phrase is literally spoken).
- Space splats at least {min_splat_spacing_txt} apart!

DIRECTIVE 3 — {n_gags} FOURTH-WALL ANIMATED GAGS & DOCUMENTARY INK ANNOTATIONS (`gags`):
Choose the exact best moments from the transcript for fourth-wall visual storytelling:
- NOTE: grandma_smacks_thug / credit_hog_sneak are SLAPSTICK for robbery/credit-theft moments ONLY. Do NOT use them as filler; prefer the animation library below for everything else.
- `type: "grandma_smacks_thug"` (duration ~3.8s, impact at `t_sec`): Use ONCE when a blatant creator robbery / $130 buyout / ripoff is exposed! (Grandma whacks masked mugger off screen + BAM! on impact!)
- `type: "credit_hog_sneak"` (duration ~3.8s, starts at `t_sec`): Use when credit theft / Stan Lee taking Jack Kirby's credit / Lichtenstein lifting panels is exposed! (Smug promoter sneaks across stage carrying stolen art boards & a gold crown!)
- `type: "crimson_x_erasure"` (duration ~4.5s, starts at `t_sec`, `target_half: "right" | "left" | "full"`): Use when someone was ERASED from history (especially **Bill Finger** on the Bob Kane vs. Bill Finger diptych -> `target_half: "right"` slashes a violent animated crimson `X` right across Bill Finger's face while the hosts explain how Kane erased him!).
- ANIMATION LIBRARY (pick MANY of these, they are cheap and reusable; set `params` accordingly): {json.dumps(fwa.CATALOG)}
  Emit them as gags with `type` = the animation name and a `params` object. `t_sec` = the second the trigger word is spoken (e.g. when the quant says "Greek letters" fire `greek_swarm`; when someone says "matrix code" fire `matrix_rain`; when numbers/odds are discussed fire `number_swarm` with mixed fat/skinny/red/black/green/sexy styles; when something collapses fire `ticker_crash`).
- `type: "archival_stamp"` (duration ~2.6s, starts at `t_sec`, `stamp_text`: e.g. "ERASED UNTIL 2015", "SOLD FOR $130", "STOLEN CREDIT", "NO CAPES NEEDED", "99.9% DESTROYED", `color`: "crimson"|"gold"|"cerulean"): Heavy archival rubber stamp slamming onto the stage!

CANON SPELLING: Gregory D. Goyins / Mr. Goyins / Goyins, Kal-El, Übermensch, Siegel & Shuster, Jack Kirby, Bill Finger, Steve Ditko, Panel Profits, The Comic Book Stock Exchange.

Return ONLY valid JSON:
{{
  "topics": [
    {{
      "start_sec": {t_lo:.1f}, "end_sec": {min(t_hi, t_lo + span/n_topics):.1f},
      "topic_tab": "2-3 WORD TAB",
      "hero_stat": "KEY NUMBER FROM THIS SEGMENT",
      "kicker": "SECTION KICKER",
      "headline": "Sharp Headline (max 46 chars)",
      "bullets": [
        {{"tag": "OPEN", "text": "Crisp 1-line point (max 74 chars).", "t_sec": {t_lo:.1f}}},
        {{"tag": "FACT", "text": "...", "t_sec": {t_lo + 28.0:.1f}}},
        {{"tag": "FLIP", "text": "...", "t_sec": {t_lo + 58.0:.1f}}},
        {{"tag": "VERDICT", "text": "...", "t_sec": {t_lo + 88.0:.1f}}}
      ],
      "exhibit_1": {{
        "visual_type": "comic_cover | archival_photo | split_versus | data_chart",
        "what_it_is": "plain factual name of the picture/object/person (max 60 chars)", "spoken_anchor": "an EXACT 2-6 word phrase copied verbatim from the transcript in this topic window that this image illustrates",
        "cover_file": "", "wiki_articles": [],
        "versus_title": "", "left_label": "", "left_sub": "", "left_wiki": [],
        "right_label": "", "right_sub": "", "right_wiki": [],
        "chart_title": "", "bars": [], "hero_value": "", "hero_label": "", "rows": []
      }},
      "exhibit_2": {{ "...same schema (MUST BE DIFFERENT VISUAL!)..." }}
    }}
  ],
  "stingers": [
    {{"t_sec": {t_lo + 60.0:.1f}, "word": "ONE WORD FROM LIBRARY", "sub": "", "color": "gold", "side": "right"}}
  ],
  "gags": [
    {{"type": "grandma_smacks_thug | credit_hog_sneak | crimson_x_erasure | archival_stamp | number_swarm | greek_swarm | matrix_rain | speed_whoosh | halftone_flash | ticker_crash | ticker_moon | balloon_pop", "t_sec": {t_lo + 55.0:.1f}, "target_half": "right", "stamp_text": "SHORT PHRASE ACTUALLY SAID", "color": "crimson", "params": {{}}}}
  ]
}}

WORD-TIMED TRANSCRIPT ({t_lo:.0f}s..{t_hi:.0f}s):
{tx_blob}
"""
        body = json.dumps({
            "model": "gpt-4o",
            "temperature": 0.25,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": "You are a disciplined, witty comic-book documentary creative director returning strict JSON."},
                {"role": "user", "content": prompt},
            ],
        }).encode("utf8")
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=body,
            method="POST",
            headers={"Authorization": f"Bearer {OPENAI_KEY}", "Content-Type": "application/json"},
        )
        print(f"[V6 DIRECTOR] Scripting chunk {ci+1}/{n_chunks}: {n_topics} paired topics, {n_stingers} surgical splats, {n_gags} fourth-wall gags...", flush=True)
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw = json.loads(resp.read().decode("utf8"))
        parsed = json.loads(raw["choices"][0]["message"]["content"])
        for tp in parsed.get("topics") or []:
            for ek in ("exhibit_1", "exhibit_2"):
                ex = tp.get(ek) or {}
                for k in ("cover_file",):
                    if ex.get(k):
                        already_used_subjects.append(ex[k])
                for wk in (ex.get("wiki_articles") or [])[:1]:
                    already_used_subjects.append(wk)
        all_topics.extend(parsed.get("topics") or [])
        all_stingers.extend(parsed.get("stingers") or [])
        all_gags.extend(parsed.get("gags") or [])

    # STRICT EPISODE-WIDE ZERO-REPEAT IMAGE RESOLVER!
    used_img_paths = set()
    fallback_covers = [c for c in [
        "superman_1.jpg", "batman_1.jpg", "marvel_comics_1.jpg", "captain_america_comics_1.jpg",
        "amazing_spider_man_1.jpg", "fantastic_four_48.jpg", "x_men_1.jpg", "watchmen_1.jpg",
        "all_star_superman_1.jpg", "batman_the_dark_knight_returns_1.jpg", "young_romance_1.jpg",
        "ms_marvel_1.jpg", "ultimate_fallout_4.jpg", "crime_suspenstories_22.jpg", "mad_1.jpg",
    ] if (COVERS_DIR / c).exists()]

    def _pick_unused_cover() -> str | None:
        for fc in fallback_covers:
            fp = str(COVERS_DIR / fc)
            if fp not in used_img_paths:
                used_img_paths.add(fp)
                return fp
        return None

    def _img_ok(path) -> bool:
        try:
            im = Image.open(path).convert("L")
            im.thumbnail((96, 96))
            a = np.array(im, dtype=np.float32)
            return a.mean() > 20.0 and a.std() > 10.0
        except Exception:
            return False

    def _resolve_ex_unique(ex: dict) -> dict:
        ex = dict(ex or {})
        what = v4.fix_v4_spelling(str(ex.get("what_it_is") or ex.get("visual_caption") or "").strip())[:70]
        anchor = str(ex.get("spoken_anchor", "")).strip().strip('"')
        a_words = re.findall(r"[a-z0-9']+", anchor.lower())
        spoken_w = set(re.findall(r"[a-z0-9']+", " ".join(str(w["word"]) for w in polished_words).lower()))
        anchored = bool(a_words) and sum(1 for w in a_words if w in spoken_w) / len(a_words) >= 0.8
        ex["visual_caption"] = (f'{what} — hosts: "{anchor}"' if (what and anchored) else what)[:135]
        vt = str(ex.get("visual_type", "archival_photo")).strip()
        if not anchored and vt in ("comic_cover", "archival_photo", "split_versus"):
            vt = "key_stat_panel"  # image not tied to a really-spoken phrase -> honest text panel
            ex["visual_type"] = vt
            ex["visual_caption"] = what or "Key number from this segment"

        if vt == "split_versus":
            pl, tl = v3.fetch_verified_wiki_image(ex.get("left_wiki") or [ex.get("left_label", "")])
            pr, tr = v3.fetch_verified_wiki_image(ex.get("right_wiki") or [ex.get("right_label", "")])
            if pl:
                ex["left_resolved_image"] = str(pl)
                used_img_paths.add(str(pl))
            if pr:
                ex["right_resolved_image"] = str(pr)
                used_img_paths.add(str(pr))
            if not (pl and pr):
                # Degrade gracefully if one Wikipedia portrait missed
                if pl:
                    ex["visual_type"] = "archival_photo"
                    ex["resolved_image"] = str(pl)
                    ex["wiki_title"] = tl or ex.get("left_label", "")
                elif pr:
                    ex["visual_type"] = "archival_photo"
                    ex["resolved_image"] = str(pr)
                    ex["wiki_title"] = tr or ex.get("right_label", "")
                else:
                    ex["visual_type"] = "key_stat_panel"
            return ex

        if vt == "comic_cover":
            cf = str(ex.get("cover_file", "")).strip()
            fp = str(COVERS_DIR / cf) if cf and (COVERS_DIR / cf).exists() else ""
            if fp and fp not in used_img_paths:
                used_img_paths.add(fp)
                ex["resolved_image"] = fp
                return ex
            # If duplicate cover, try Wikipedia fallback or unused cover
            img_p, wtitle = v3.fetch_verified_wiki_image(ex.get("wiki_articles") or [])
            if img_p and str(img_p) not in used_img_paths:
                used_img_paths.add(str(img_p))
                ex["visual_type"] = "archival_photo"
                ex["resolved_image"] = str(img_p)
                ex["wiki_title"] = wtitle
                return ex
            uc = _pick_unused_cover()
            if uc:
                ex["resolved_image"] = uc
                return ex
            ex["visual_type"] = "key_stat_panel"
            return ex

        if vt == "archival_photo":
            for cand in (ex.get("wiki_articles") or []):
                img_p, wtitle = v3.fetch_verified_wiki_image([cand])
                if img_p and str(img_p) not in used_img_paths and _img_ok(img_p):
                    used_img_paths.add(str(img_p))
                    ex["resolved_image"] = str(img_p)
                    ex["wiki_title"] = wtitle
                    return ex
            # No relevant unique image found -> honest text stat panel (NEVER an unrelated cover!)
            ex["visual_type"] = "key_stat_panel"
            return ex

        return ex

    _orig_resolve = _resolve_ex_unique

    def _resolve_ex_unique(ex: dict) -> dict:
        r = _orig_resolve(ex)
        vt = r.get("visual_type")
        if vt == "key_stat_panel" or (vt == "data_chart" and not (r.get("bars") or r.get("rows"))):
            a_w = re.findall(r"[a-z0-9']+", str(ex.get("spoken_anchor", "")).lower())
            sp = set(re.findall(r"[a-z0-9']+", " ".join(str(w["word"]) for w in polished_words).lower()))
            ok = bool(a_w) and sum(1 for w in a_w if w in sp) / len(a_w) >= 0.8
            r["visual_type"] = "quote_card"
            r["quote"] = str(ex.get("spoken_anchor", "")).strip() if ok else str(ex.get("what_it_is", ""))
            r["visual_caption"] = f'Said on the mic: "{r["quote"]}"' if ok else r.get("visual_caption", "")
        return r

    cleaned_topics = []
    for i, tp in enumerate(all_topics):
        tp["topic_tab"] = v4.fix_v4_spelling(str(tp.get("topic_tab", f"TOPIC {i+1:02d}")).strip().upper())[:24]
        tp["hero_stat"] = v4.fix_v4_spelling(str(tp.get("hero_stat", f"0{i+1}")).strip().upper())[:10]
        tp["kicker"] = v4.fix_v4_spelling(str(tp.get("kicker", "THE FOUR-COLOR VAULT")).strip().upper())[:44]
        tp["headline"] = v4.fix_v4_spelling(str(tp.get("headline", "")).strip())[:52]

        s0 = (4.0 if dur <= 190.0 else 8.0) if i == 0 else float(cleaned_topics[-1]["end_sec"])
        raw_e = float(tp.get("end_sec", s0 + (dur - 8.0) / max(1, len(all_topics))))
        min_span = 26.0 if dur <= 190.0 else 42.0
        s1 = dur if i == len(all_topics) - 1 else max(s0 + min_span, min(dur - min_span * 0.6, raw_e))
        tp["start_sec"] = round(s0, 2)
        tp["end_sec"] = round(s1, 2)

        raw_b = tp.get("bullets") or []
        buls = []
        sp = max(16.0, s1 - s0)
        for bi in range(4):
            b = raw_b[bi] if bi < len(raw_b) else {"tag": f"BEAT {bi+1}", "text": tp["headline"]}
            bt = s0 if bi == 0 else float(b.get("t_sec", s0 + sp * bi / 4.0))
            if bi > 0:
                bt = max(buls[-1]["t_sec"] + 4.0, min(s1 - (4 - bi) * 3.5, bt))
            buls.append({
                "tag": v4.fix_v4_spelling(str(b.get("tag", f"BEAT {bi+1}")).strip().upper())[:12],
                "text": v4.fix_v4_spelling(str(b.get("text", "")).strip())[:80],
                "t_sec": round(bt, 2),
            })
        tp["bullets"] = buls
        tp["exhibit_1"] = _resolve_ex_unique(tp.get("exhibit_1"))
        tp["exhibit_2"] = _resolve_ex_unique(tp.get("exhibit_2"))
        cleaned_topics.append(tp)

    # CODE-LEVEL GROUNDING: drop any annotation whose text/numbers are not actually spoken
    spoken_all = " ".join(str(w["word"]) for w in polished_words).lower()
    spoken_digits = set(re.findall(r"\d+", re.sub(r"(?<=\d),(?=\d)", "", spoken_all)))
    def _grounded(txt: str) -> bool:
        nums = re.findall(r"\d+", txt.replace(",", ""))
        return all(n in spoken_digits for n in nums)
    erase_said = bool(re.search(r"\b(erase[ds]?|erasing|stole|stolen|robbed|ripped off|cut out)\b", spoken_all))
    all_stingers = [st for st in all_stingers if _grounded(str(st.get("sub", "")))]
    all_gags = [g for g in all_gags if _grounded(str(g.get("stamp_text", "")))
                and not (g.get("type") == "crimson_x_erasure" and not erase_said)]

    # Enforce SPARSE discipline on 1966 Batman stingers (>= 75s full / >= 32s in 2-min pilot!)
    min_stinger_gap = 20.0 if dur <= 190.0 else 60.0
    min_gag_gap = 9.0 if dur <= 190.0 else 14.0
    cleaned_stingers = []
    for st in sorted(all_stingers, key=lambda x: float(x.get("t_sec", 0))):
        ts = float(st.get("t_sec", 0))
        if ts < 14.0 or ts > dur - 5.0:
            continue
        if cleaned_stingers and ts - cleaned_stingers[-1]["t_sec"] < min_stinger_gap:
            continue
        cleaned_stingers.append({
            "t_sec": round(ts, 2),
            "word": v4.fix_v4_spelling(str(st.get("word", "POW!")).strip().upper())[:14],
            "sub": v4.fix_v4_spelling(str(st.get("sub", "")).strip().upper())[:20],
            "color": st.get("color", "gold") if st.get("color") in ("gold", "crimson", "cerulean") else "gold",
            "side": st.get("side", "center") if st.get("side") in ("left", "right", "center") else "center",
        })

    # Clean fourth-wall gags & documentary ink annotations (max 1 of each slapstick per episode)
    cleaned_gags = []
    used_slapstick = set()
    for g in sorted(all_gags, key=lambda x: float(x.get("t_sec", 0))):
        gtype = str(g.get("type", "")).strip()
        if gtype not in ("grandma_smacks_thug", "credit_hog_sneak", "crimson_x_erasure", "archival_stamp") and gtype not in fwa.DURATIONS:
            continue
        ts = float(g.get("t_sec", 0))
        if ts < 14.0 or ts > dur - 5.0:
            continue
        if gtype == "balloon_pop":
            bt_words = re.findall(r"[a-z0-9']+", str((g.get("params") or {}).get("text", "")).lower())
            spoken_set = set(re.findall(r"[a-z0-9']+", spoken_all))
            if not bt_words or sum(1 for w in bt_words if w in spoken_set) / len(bt_words) < 0.8:
                continue
        if gtype in ("grandma_smacks_thug", "credit_hog_sneak"):
            if gtype in used_slapstick:
                continue
            used_slapstick.add(gtype)
        if cleaned_gags and ts - cleaned_gags[-1]["t_sec"] < min_gag_gap:
            continue
        cleaned_gags.append({
            "type": gtype,
            "t_sec": round(ts, 2),
            "target_half": g.get("target_half", "right") if g.get("target_half") in ("left", "right", "full") else "right",
            "params": g.get("params") if isinstance(g.get("params"), dict) else {},
            "stamp_text": v4.fix_v4_spelling(str(g.get("stamp_text", "ERASED")).strip().upper())[:22],
            "color": g.get("color", "crimson") if g.get("color") in ("crimson", "gold", "cerulean") else "crimson",
        })

    out = {"topics": cleaned_topics, "stingers": cleaned_stingers, "gags": cleaned_gags}
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(json.dumps(out, indent=2), encoding="utf8")
    print(
        f"[V6 DIRECTOR] Plan locked: {len(cleaned_topics)} topics ({len(used_img_paths)} UNIQUE visuals, ZERO repeats!), "
        f"{len(cleaned_stingers)} sparse word-beat splats, {len(cleaned_gags)} fourth-wall gags!",
        flush=True,
    )
    for g in cleaned_gags:
        print(f"  [GAG] {g['t_sec']:6.1f}s ({g['t_sec']/60:5.2f}m) -> {g['type']} ({g.get('stamp_text') or g.get('target_half')})", flush=True)
    for st in cleaned_stingers:
        print(f"  [SPLAT] {st['t_sec']:6.1f}s ({st['t_sec']/60:5.2f}m) -> {st['word']} {st['sub']}", flush=True)
    return out


# ==============================================================================
# 5. V6 24FPS MOTION TOP STAGE (WITH FOURTH-WALL GAGS + CRIMSON X + ARCHIVAL STAMPS)
# ==============================================================================
def render_v6_motion_top_stage(
    show: dict,
    plan_v6: dict,
    title_png: Path,
    time_offset: float,
    total_dur: float,
    out_mp4: Path,
    work_dir: Path,
    fps: int = 24,
):
    assets_dir = work_dir / "v6_assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    shell_np = np.ascontiguousarray(np.array(v5.render_v5_stage_shell(show, assets_dir / "stage_shell.png"), dtype=np.uint8))
    title_img = Image.open(title_png).convert("RGB").resize((W, TOP_H), Image.Resampling.LANCZOS)
    title_np = np.ascontiguousarray(np.array(title_img, dtype=np.uint8))

    # Load reusable Fourth-Wall Library sprites
    grandma_rgba = Image.open(FW_LIB / "grandma_keyed.png").convert("RGBA") if (FW_LIB / "grandma_keyed.png").exists() else None
    thug_rgba = Image.open(FW_LIB / "thug_keyed.png").convert("RGBA") if (FW_LIB / "thug_keyed.png").exists() else None
    hog_rgba = Image.open(FW_LIB / "credit_hog_keyed.png").convert("RGBA") if (FW_LIB / "credit_hog_keyed.png").exists() else None

    recap_rgba = render_bumper_rgba("PREVIOUSLY", show["recap_text"], "crimson", assets_dir / "bumper_recap.png") if show.get("recap_text") else None
    next_rgba = render_bumper_rgba("UP NEXT", show["next_text"], "gold", assets_dir / "bumper_next.png") if show.get("next_text") else None

    topics = plan_v6["topics"]
    title_hold = time_offset + (4.0 if total_dur <= 190.0 else 8.0)
    phases = []

    print(f"[V6 ASSETS] Rendering {len(topics)} dual-exhibit Ping-Pong topics (split diptychs + Ken Burns + Swiss panels)...", flush=True)
    for ti, tp in enumerate(topics):
        buls = tp["bullets"]
        s0 = max(title_hold, float(tp["start_sec"]) + time_offset)
        s1 = min(total_dur, float(tp["end_sec"]) + time_offset)
        t_flip = max(s0 + 6.0, min(s1 - 6.0, float(buls[2]["t_sec"]) + time_offset))

        def _prep_ex(ex_obj, png_p):
            if ex_obj.get("visual_type") == "quote_card":
                return render_quote_card_png(ex_obj, png_p)
            if ex_obj.get("visual_type") == "split_versus":
                return render_split_versus_exhibit_png(ex_obj, png_p)
            return v5.render_exhibit_chrome_card_png(ex_obj, png_p)

        txt_a0 = np.array(v5.render_swiss_text_panel_png(show, tp, ti, 0, False, assets_dir / f"t{ti:02d}_txt_a0.png"), dtype=np.uint8)
        txt_a1 = np.array(v5.render_swiss_text_panel_png(show, tp, ti, 1, False, assets_dir / f"t{ti:02d}_txt_a1.png"), dtype=np.uint8)
        ex1_f, ex1_kb, ex1_vp = _prep_ex(tp["exhibit_1"], assets_dir / f"t{ti:02d}_ex1.png")
        phases.append({
            "t0": s0, "t1": t_flip, "is_b": False,
            "t_b1": float(buls[1]["t_sec"]) + time_offset,
            "txt0": txt_a0, "txt1": txt_a1,
            "ex_frame": np.array(ex1_f, dtype=np.uint8),
            "kb_canvas": ex1_kb, "vp_box": ex1_vp, "kb_mode": ti * 2,
        })

        txt_b0 = np.array(v5.render_swiss_text_panel_png(show, tp, ti, 2, True, assets_dir / f"t{ti:02d}_txt_b0.png"), dtype=np.uint8)
        txt_b1 = np.array(v5.render_swiss_text_panel_png(show, tp, ti, 3, True, assets_dir / f"t{ti:02d}_txt_b1.png"), dtype=np.uint8)
        ex2_f, ex2_kb, ex2_vp = _prep_ex(tp["exhibit_2"], assets_dir / f"t{ti:02d}_ex2.png")
        phases.append({
            "t0": t_flip, "t1": s1, "is_b": True,
            "t_b1": float(buls[3]["t_sec"]) + time_offset,
            "txt0": txt_b0, "txt1": txt_b1,
            "ex_frame": np.array(ex2_f, dtype=np.uint8),
            "kb_canvas": ex2_kb, "vp_box": ex2_vp, "kb_mode": ti * 2 + 1,
        })

    if phases:
        phases[-1]["t1"] = total_dur

    # Pre-render sparse 1966 Batman sitcom onomatopoeia splats (PLUS dedicated BAM! for Grandma purse-smack!)
    stingers = []
    for si, st in enumerate(plan_v6.get("stingers") or []):
        t_fire = float(st["t_sec"]) + time_offset
        if t_fire < title_hold + 1.0 or t_fire > total_dur - 2.0:
            continue
        rgba = b66.load_or_render_batman66_splat(st["word"], st.get("sub", ""), st["color"], assets_dir / f"stinger_{si:02d}.png")
        cx = int(W * (0.28 if st["side"] == "left" else (0.72 if st["side"] == "right" else 0.50)))
        cy = int(TOP_H * 0.49)
        stingers.append({"t0": t_fire, "dur": 1.45, "rgba": rgba, "cx": cx, "cy": cy})

    # Pre-render gag assets (stamps & Grandma's 1966 Batman BAM! hit)
    gags = []
    bam_rgba = b66.load_or_render_batman66_splat("BAM!", "", "crimson", assets_dir / "gag_bam.png")
    stolen_stamp_rgba = render_archival_stamp_rgba("STOLEN CREDIT!", "crimson", assets_dir / "gag_stolen_stamp.png")

    for gi, g in enumerate(plan_v6.get("gags") or []):
        tb = float(g["t_sec"]) + time_offset
        if tb < title_hold + 2.0 or tb > total_dur - 4.0:
            continue
        obj = dict(g, t_b=tb)
        if g["type"] == "archival_stamp":
            obj["stamp_rgba"] = render_archival_stamp_rgba(g.get("stamp_text", "VERIFIED"), g.get("color", "crimson"), assets_dir / f"stamp_{gi:02d}.png")
        elif g["type"] in fwa.DURATIONS:
            try:
                obj["anim"] = fwa.make(g["type"], g.get("params") or {}, seed=1000 + gi * 17)
            except Exception as e:
                print(f"[V6 GAG] skipped {g['type']}: {e}", flush=True)
                continue
        elif g["type"] == "grandma_smacks_thug":
            # Add BAM! stinger on the exact impact beat!
            stingers.append({"t0": tb, "dur": 1.30, "rgba": bam_rgba, "cx": int(W * 0.52), "cy": int(TOP_H * 0.48)})
        gags.append(obj)

    def _compose_phase(ph: dict, t_now: float) -> np.ndarray:
        buf = shell_np.copy()
        prog = max(0.0, min(1.0, (t_now - ph["t0"]) / max(0.5, ph["t1"] - ph["t0"])))
        txt_np = ph["txt1"] if t_now >= ph["t_b1"] else ph["txt0"]
        ex_np = ph["ex_frame"].copy()
        if ph["kb_canvas"] is not None and ph["vp_box"] is not None:
            vx, vy, vw, vh = ph["vp_box"]
            ex_np[vy:vy + vh, vx:vx + vw] = np.array(v5.ken_burns_crop(ph["kb_canvas"], vw, vh, prog, ph["kb_mode"]), dtype=np.uint8)
        if not ph["is_b"]:
            buf[PANE_Y:PANE_Y + PANE_H, LEFT_X:LEFT_X + PANE_W] = txt_np
            buf[PANE_Y:PANE_Y + PANE_H, RIGHT_X:RIGHT_X + PANE_W] = ex_np
        else:
            buf[PANE_Y:PANE_Y + PANE_H, LEFT_X:LEFT_X + PANE_W] = ex_np
            buf[PANE_Y:PANE_Y + PANE_H, RIGHT_X:RIGHT_X + PANE_W] = txt_np
        return buf

    n_frames = int(round(total_dur * fps))
    wipe_dur = 0.48
    proc = subprocess.Popen(
        [
            FFMPEG, "-y", "-v", "error",
            "-f", "rawvideo", "-vcodec", "rawvideo",
            "-s", f"{W}x{TOP_H}", "-pix_fmt", "rgb24", "-r", str(fps),
            "-i", "-",
            "-r", str(fps), "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "2800k", "-pix_fmt", "yuv420p",
            str(out_mp4),
        ],
        stdin=subprocess.PIPE,
    )

    print(f"[V6 MOTION] Rendering {n_frames} 24fps cinema frames ({total_dur/60:.2f}m) with Fourth-Wall Gags & Crimson X Annotations...", flush=True)
    t_start = time.time()
    p_idx = 0
    for fi in range(n_frames):
        t = fi / fps
        cur_ph = None
        if t < title_hold:
            u_t = t / max(0.1, title_hold)
            sc_t = 1.0 + 0.04 * u_t
            nw, nh = int(W * sc_t), int(TOP_H * sc_t)
            t_im = title_img.resize((nw, nh), Image.Resampling.BILINEAR)
            x0, y0 = (nw - W) // 2, (nh - TOP_H) // 2
            frame_np = np.array(t_im.crop((x0, y0, x0 + W, y0 + TOP_H)), dtype=np.uint8)
        else:
            while p_idx + 1 < len(phases) and t >= phases[p_idx]["t1"]:
                p_idx += 1
            cur_ph = phases[p_idx]
            cur_np = _compose_phase(cur_ph, t)
            dt_p = t - cur_ph["t0"]
            if 0.0 <= dt_p < wipe_dur:
                prev_np = title_np if p_idx == 0 else _compose_phase(phases[p_idx - 1], cur_ph["t0"])
                wp = dt_p / wipe_dur
                frame_np = v5.composite_diagonal_four_color_wipe(prev_np, cur_np, wp * wp * (3.0 - 2.0 * wp))
            else:
                frame_np = cur_np

        # --- FOURTH-WALL GAGS & DOCUMENTARY INK ANNOTATIONS ---
        for g in gags:
            gt = g["type"]
            tb = g["t_b"]
            if gt == "grandma_smacks_thug" and grandma_rgba is not None and thug_rgba is not None:
                g_start, g_imp, g_end = tb - 1.45, tb, tb + 2.35
                if g_start <= t <= g_end:
                    base_im = Image.fromarray(frame_np, "RGB")
                    if t < g_start + 0.45:
                        u = (t - g_start) / 0.45
                        ue = 1.0 - (1.0 - u) ** 3
                        gx, gy, gang = 610, int(TOP_H + 220 - 470 * ue), 12.0 * (1.0 - ue)
                    elif t < g_imp - 0.18:
                        u = (t - (g_start + 0.45)) / max(0.1, (g_imp - 0.18) - (g_start + 0.45))
                        gx, gy, gang = int(610 - 55 * u), TOP_H - 250, 14.0 * u
                    elif t < g_imp + 0.12:
                        u = (t - (g_imp - 0.18)) / 0.30
                        ue = u * u * (3.0 - 2.0 * u)
                        gx, gy, gang = int(555 + 245 * ue), TOP_H - 252, 14.0 - 24.0 * ue
                    elif t < g_end - 0.45:
                        u = (t - (g_imp + 0.12)) / max(0.1, (g_end - 0.45) - (g_imp + 0.12))
                        gx, gy, gang = int(800 - 30 * u), int(TOP_H - 252 - 14 * abs(math.sin(u * math.pi * 2.0))), -10.0 + 10.0 * min(1.0, u * 2.5)
                    else:
                        u = (t - (g_end - 0.45)) / 0.45
                        gx, gy, gang = 770, int((TOP_H - 252) + 520 * (u * u)), 0.0
                    gs = grandma_rgba.rotate(gang, resample=Image.Resampling.BILINEAR, expand=True)
                    base_im.paste(gs, (gx - gs.width // 2, gy - gs.height // 2), gs)

                    if t < g_imp:
                        u = (t - g_start) / max(0.1, g_imp - g_start)
                        ue = 1.0 - (1.0 - u) ** 2
                        tx = int(1760 - 720 * ue)
                        ty = int(TOP_H - 245 - 24 * abs(math.sin(u * math.pi * 3.0)))
                        ts = thug_rgba.rotate(10.0 * math.sin(u * math.pi * 3.0), resample=Image.Resampling.BILINEAR, expand=True)
                        base_im.paste(ts, (tx - ts.width // 2, ty - ts.height // 2), ts)
                    elif t < g_imp + 1.15:
                        u = (t - g_imp) / 1.15
                        tx = int(1040 + 1320 * (u ** 0.92))
                        ty = int((TOP_H - 245) - 220 * math.sin(u * math.pi * 0.85) + 90 * (u * u))
                        ts = thug_rgba.rotate(-460.0 * u, resample=Image.Resampling.BILINEAR, expand=True)
                        base_im.paste(ts, (tx - ts.width // 2, ty - ts.height // 2), ts)
                    frame_np = np.array(base_im, dtype=np.uint8)
                    if 0.0 <= (t - g_imp) < 0.18:
                        frame_np = np.roll(np.roll(frame_np, int(round(math.sin((t - g_imp) * 120.0) * 10.0)), axis=1),
                                           int(round(math.cos((t - g_imp) * 140.0) * 7.0)), axis=0)

            elif gt == "credit_hog_sneak" and hog_rgba is not None:
                # Smug executive tip-toes across the stage carrying stolen comic boards + gold crown!
                dur_h = 3.8
                if tb <= t <= tb + dur_h:
                    u = (t - tb) / dur_h
                    hx = int(-180 + (W + 380) * u)
                    hy = int(TOP_H - 235 - 28 * abs(math.sin(u * math.pi * 7.0)))
                    hang = 6.0 * math.sin(u * math.pi * 7.0)
                    base_im = Image.fromarray(frame_np, "RGB")
                    hs = hog_rgba.rotate(hang, resample=Image.Resampling.BILINEAR, expand=True)
                    base_im.paste(hs, (hx - hs.width // 2, hy - hs.height // 2), hs)
                    if 0.35 <= u <= 0.82:
                        base_im.paste(stolen_stamp_rgba, (W // 2 - stolen_stamp_rgba.width // 2, 130), stolen_stamp_rgba)
                    frame_np = np.array(base_im, dtype=np.uint8)

            elif gt == "crimson_x_erasure" and cur_ph is not None:
                # Violent 2-stroke hand-inked crimson 'X' slashing across the exhibit portrait!
                dur_x = 4.6
                if tb <= t <= tb + dur_x:
                    ex_x0 = LEFT_X if cur_ph["is_b"] else RIGHT_X
                    th = g.get("target_half", "right")
                    if th == "right":
                        xbox = (ex_x0 + 475, PANE_Y + 86, ex_x0 + 856, PANE_Y + 468)
                    elif th == "left":
                        xbox = (ex_x0 + 44, PANE_Y + 86, ex_x0 + 425, PANE_Y + 468)
                    else:
                        xbox = (ex_x0 + 180, PANE_Y + 86, ex_x0 + 720, PANE_Y + 485)
                    prog_x = min(1.0, (t - tb) / 0.85)
                    frame_np = draw_animated_crimson_x(frame_np, xbox, prog_x)
                    if 0.0 <= (t - tb) < 0.12 or 0.38 <= (t - tb) < 0.48:
                        frame_np = np.roll(frame_np, 5, axis=1)

            elif gt in fwa.DURATIONS and g.get("anim") is not None:
                if 0.0 <= (t - tb) <= g["anim"].dur:
                    frame_np = g["anim"].render(frame_np, t - tb)

            elif gt == "archival_stamp" and cur_ph is not None:
                dur_st = 2.6
                if tb <= t <= tb + dur_st:
                    dt = t - tb
                    st_rgba = g["stamp_rgba"]
                    if dt < 0.16:
                        u = dt / 0.16
                        sc_st = 2.1 - 1.1 * (u * u)
                    elif dt < dur_st - 0.35:
                        sc_st = 1.0
                    else:
                        sc_st = 1.0
                    alpha_st = 1.0 if dt < dur_st - 0.35 else max(0.0, (dur_st - dt) / 0.35)
                    rw, rh = max(16, int(st_rgba.width * sc_st)), max(16, int(st_rgba.height * sc_st))
                    spr = st_rgba.resize((rw, rh), Image.Resampling.BILINEAR)
                    if alpha_st < 0.99:
                        sa = np.array(spr, dtype=np.uint8)
                        sa[:, :, 3] = (sa[:, :, 3].astype(np.float32) * alpha_st).astype(np.uint8)
                        spr = Image.fromarray(sa, "RGBA")
                    ex_cx = (LEFT_X if cur_ph["is_b"] else RIGHT_X) + PANE_W // 2
                    base_im = Image.fromarray(frame_np, "RGB")
                    base_im.paste(spr, (ex_cx - spr.width // 2, PANE_Y + PANE_H // 2 - spr.height // 2), spr)
                    frame_np = np.array(base_im, dtype=np.uint8)
                    if 0.14 <= dt < 0.24:
                        frame_np = np.roll(frame_np, int(round(math.sin(dt * 140) * 6)), axis=0)

        # --- SPARSE WORD-BEAT INKED COMIC SPLATS ---
        for st in stingers:
            dt = t - st["t0"]
            if 0.0 <= dt <= st["dur"]:
                if dt < 0.20:
                    u = dt / 0.20
                    sc_s = 0.16 + 1.02 * math.sin(u * math.pi * 0.68)
                    ang = -18.0 * (1.0 - u) - 4.0
                    alpha = min(1.0, u * 2.8)
                    if dt < 0.13:
                        frame_np = np.roll(np.roll(frame_np, int(round(math.sin(dt * 95.0) * 6.0)), axis=1),
                                           int(round(math.cos(dt * 110.0) * 4.0)), axis=0)
                elif dt < 1.05:
                    u = (dt - 0.20) / 0.85
                    sc_s = 1.00 + 0.045 * math.sin(u * math.pi)
                    ang = -4.0 + 2.0 * u
                    alpha = 1.0
                else:
                    u = (dt - 1.05) / (st["dur"] - 1.05)
                    sc_s = 1.00 + 0.28 * (u * u)
                    ang = -2.0 + 9.0 * u
                    alpha = max(0.0, 1.0 - u)

                rgba = st["rgba"]
                spr = rgba.resize((max(16, int(rgba.width * sc_s)), max(16, int(rgba.height * sc_s))), Image.Resampling.BILINEAR).rotate(ang, resample=Image.Resampling.BILINEAR, expand=True)
                if alpha < 0.99:
                    sa = np.array(spr, dtype=np.uint8)
                    sa[:, :, 3] = (sa[:, :, 3].astype(np.float32) * alpha).astype(np.uint8)
                    spr = Image.fromarray(sa, "RGBA")
                base_im = Image.fromarray(frame_np, "RGB")
                base_im.paste(spr, (st["cx"] - spr.width // 2, st["cy"] - spr.height // 2), spr)
                frame_np = np.array(base_im, dtype=np.uint8)
                break

        # --- SERIES CONTINUITY BUMPERS (PREVIOUSLY / UP NEXT) ---
        bump, b_al = None, 1.0
        if recap_rgba is not None and t < title_hold - 0.2:
            bump = recap_rgba
            b_al = min(1.0, t / 0.6, max(0.0, (title_hold - 0.2 - t) / 0.5))
        elif next_rgba is not None and t >= max(title_hold + 8.0, total_dur - 26.0):
            bump = next_rgba
            b_al = min(1.0, (t - max(title_hold + 8.0, total_dur - 26.0)) / 0.7, max(0.0, (total_dur - t) / 0.6))
        if bump is not None and b_al > 0.02:
            bb = bump
            if b_al < 0.99:
                ba = np.array(bb)
                ba[:, :, 3] = (ba[:, :, 3].astype(np.float32) * b_al).astype(np.uint8)
                bb = Image.fromarray(ba, "RGBA")
            base_im = Image.fromarray(frame_np, "RGB")
            base_im.paste(bb, ((W - bb.width) // 2, TOP_H - bb.height - 14), bb)
            frame_np = np.array(base_im, dtype=np.uint8)

        proc.stdin.write(frame_np.tobytes())

    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("V6 24fps top stage encode failed")
    print(f"[V6 MOTION] Rendered {n_frames} frames in {time.time() - t_start:.1f}s!", flush=True)


# ==============================================================================
# 6. FULL UNCUT V6 PRODUCER
# ==============================================================================
def produce_v6_episode(audio_src: Path, show: dict, out_mp4: Path, work_dir: Path, force_plan: bool = False, max_seconds: float = 0.0, script_path: str = ""):
    t_all = time.time()
    work_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    # 1. Master 100% UNCUT audio (or bounded pilot slice when --max-seconds > 0)
    norm_wav = work_dir / "uncut_speech_norm.wav"
    if not norm_wav.exists():
        print(f"[AUDIO] Normalizing source: {audio_src.name}...", flush=True)
        speech_arr = v3.normalize_to_wav(audio_src, norm_wav, sr=44100)
    else:
        speech_arr = v3.read_wav_f32(norm_wav)

    if max_seconds > 0:
        n_keep = min(len(speech_arr), int(round(max_seconds * 44100)))
        speech_arr = speech_arr[:n_keep].copy()
        fade_n = min(len(speech_arr), int(1.2 * 44100))
        if fade_n > 0:
            ramp = np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
            speech_arr[-fade_n:] *= ramp[:, None] if speech_arr.ndim == 2 else ramp

    speech_dur = len(speech_arr) / 44100.0
    intro_lead = 4.0 if max_seconds > 0 else 8.0
    outro_tail = 2.5 if max_seconds > 0 else 10.0

    theme_wav = THEME_S1_WAV if show.get("season", 1) == 1 else THEME_S2_WAV
    mixed_arr, time_offset = v3.build_uncut_broadcast_mix(speech_arr, theme_wav, sr=44100, intro_lead_sec=intro_lead, outro_tail_sec=outro_tail)
    total_dur = len(mixed_arr) / 44100.0
    master_wav = work_dir / "master_broadcast_mix.wav"
    v3.write_wav_f32(master_wav, mixed_arr, sr=44100)
    print(f"[AUDIO] Mastered broadcast: speech={speech_dur/60:.2f}m, total={total_dur/60:.2f}m (pilot={max_seconds > 0})", flush=True)

    # 2. Exact Whisper word transcription (trim to pilot slice if --max-seconds > 0!)
    if max_seconds > 0:
        pilot_src = work_dir / f"pilot_{int(max_seconds)}s.wav"
        v3.write_wav_f32(pilot_src, speech_arr, sr=44100)
        tx = v3.transcribe_words_exact(pilot_src, work_dir / f"whisper_words_pilot_{int(max_seconds)}s.json")
    else:
        tx = v3.transcribe_words_exact(audio_src, work_dir / "whisper_words_exact.json")

    # 3. Sentence-locked diarization (ZERO mid-sentence Marcus/Elena cuts!)
    turns, labeled_words = v4.diarize_sentences_clean(speech_arr, 44100, tx.get("segments") or [], tx.get("words") or [])

    # 4. OCD Broadcast Copy-Editor pass (100% word retention, punctuation, caps & spelling!)
    ocd_cache = work_dir / (f"ocd_polished_pilot_{int(max_seconds)}s.json" if max_seconds > 0 else "ocd_polished_words.json")
    polished_words = v4.copy_edit_turns_ocd(turns, labeled_words, ocd_cache, force=force_plan)

    # 5. Unified 3-line Subtitle Blocks -> drives BOTH ASS subtitles AND 100% locked Rim-Lights!
    blocks = v4.build_unified_subtitle_blocks(polished_words, time_offset, total_dur)
    sub_ass = work_dir / "v6_ocd_subtitles.ass"
    v4.write_v4_per_host_ass(blocks, sub_ass)
    ass_esc = str(sub_ass).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")

    # 6. Autonomous Creative Director plan (zero-repeat visuals + sparse 1966 Batman splats + fourth-wall gags!)
    plan_cache = work_dir / (f"v6_director_plan_pilot_{int(max_seconds)}s.json" if max_seconds > 0 else "v6_director_plan.json")
    script_text = Path(script_path).read_text(encoding="utf8", errors="ignore") if script_path and Path(script_path).exists() else ""
    plan_v6 = curate_autonomous_v6_plan(show, tx, polished_words, speech_dur, plan_cache, force=force_plan, script_text=script_text)
    title_png = work_dir / "title_top_v6.png"
    v3.render_v3_title_top_png(show, title_png)

    top_mp4 = work_dir / "top_motion_stage_v6.mp4"
    render_v6_motion_top_stage(show, plan_v6, title_png, time_offset, total_dur, top_mp4, work_dir, fps=24)

    # 7. 100% subtitle-locked Lower Host Console (162px portraits + rim-lights + 24-bar sound meters)
    tpl_dir = work_dir / "v6_host_templates"
    tpl_dir.mkdir(parents=True, exist_ok=True)
    templates = v3.render_v3_host_bar_templates(tpl_dir)
    bar_mp4 = work_dir / "lower_console_bar_v6.mp4"
    v4.render_v4_subtitle_locked_lower_bar(mixed_arr, 44100, blocks, time_offset, speech_dur, templates, bar_mp4, fps=12)

    # 8. Final 1080p Apple Silicon VideoToolbox composite!
    print(f"[RENDER] Compositing final 1080p V6 broadcast -> {out_mp4}...", flush=True)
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
        "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "2200k", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-movflags", "+faststart", "-shortest",
        str(out_mp4),
    ])
    mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"[DONE V6] {out_mp4.name}: {total_dur/60:.2f}m | {mb:.1f} MB | elapsed {time.time() - t_all:.1f}s", flush=True)


def main():
    ap = argparse.ArgumentParser(description="Panel Profits Broadcast Motion Engine V6 — Autonomous Creative Director")
    ap.add_argument("--audio", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--code", default="S1 · PROLOGUE PT 2")
    ap.add_argument("--badge", default="SEASON 1 · PROLOGUE (PART 2 OF 3)")
    ap.add_argument("--kicker", default="BOOK ONE · PROLOGUE: CREATOR WARS & THE NEW GODS")
    ap.add_argument("--title", default="The Stolen History of Superhero Creators")
    ap.add_argument("--subtitle", default="Kirby vs. Stan Lee, Bob Kane & Bill Finger, Scarred Backs & The New American Pantheon")
    ap.add_argument("--top-right", default="PROLOGUE · PART 2 OF 3")
    ap.add_argument("--book-credit", default="Panel Profits: The Architecture of Sequential Art Equities")
    ap.add_argument("--season", type=int, default=1)
    ap.add_argument("--max-seconds", type=float, default=0.0)
    ap.add_argument("--script", default="")
    ap.add_argument("--recap", default="")
    ap.add_argument("--next", dest="next_text", default="")
    ap.add_argument("--force-plan", action="store_true")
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
        "recap_text": args.recap,
        "next_text": args.next_text,
    }
    produce_v6_episode(Path(args.audio), show, Path(args.out), Path(args.work), force_plan=args.force_plan, max_seconds=args.max_seconds, script_path=args.script)


if __name__ == "__main__":
    main()
