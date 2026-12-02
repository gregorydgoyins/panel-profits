#!/usr/bin/env python3
"""
PANEL PROFITS & THE FOUR-COLOR VAULT — BROADCAST MOTION ENGINE V5
"THE GRAPHIC NOVEL IN MOTION" (24fps Filmmaker Edition)

Upgrades the Top Stage (1920x696) from static slides to TRUE 24fps cinema motion:
  1. LIVING 24FPS KEN BURNS CAMERA on every museum painting, archival photo, and comic cover
     (smooth push-in / pull-back / lateral museum track — ZERO frozen still frames!).
  2. KILLER SWISS KINETIC TYPOGRAPHY + PING-PONG PANEL CHOREOGRAPHY:
       - Phase A (Topic Open): LEFT = Kinetic Swiss Typography + Giant Display Numeral +
         Glowing New Topic Tab | RIGHT = Living Ken Burns Exhibit #1.
       - Phase B (Mid-Topic Ping-Pong): 4-Color Diagonal Comic-Panel Gutter Wipe flips
         LEFT = Living Ken Burns Exhibit #2 | RIGHT = Swiss Typography Deep Dive!
       - Every beat line slides smoothly into place on exact Whisper word cues with an
         expanding Process Cerulean kinetic bar.
  3. GRAPHIC-NOVEL ONOMATOPOEIA & IMPACT STINGERS (BAM! / POW! / WHAM! / SMACK! / $15M!):
       - Curated directly onto exact Whisper punchline timestamps.
       - Pre-rendered as razor-sharp Four-Color Vault vector starbursts (transparent RGBA).
       - Spring-physics POP-IN (scale 0.18 -> 1.16 -> 1.00, whip-tilt, 3-frame micro-shake)
         then crisp whip-out right on the spoken beat!
  4. 4-COLOR DIAGONAL COMIC-PANEL GUTTER WIPES between topics and Ping-Pong flips.
  5. V4 OCD-GRADE COPY-EDITED SUBTITLES + 100% SUBTITLE-LOCKED WEBSITE HOVER RIM-LIGHTS
     + 162px Face-Cropped Portraits + Live 24-Bar Moving Voice Sound Meters.
"""
import argparse
import base64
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

FFMPEG = v3.FFMPEG
CHROME = v3.CHROME
COVERS_DIR = v3.COVERS_DIR
OPENAI_KEY = v3.OPENAI_KEY
THEME_S1_WAV = v3.THEME_S1_WAV
THEME_S2_WAV = v3.THEME_S2_WAV

W, H = 1920, 1080
TOP_H = 696
BAR_H = H - TOP_H  # 384

# Top-stage pane geometry (symmetric 902x602 left & right bays beneath 58px header)
PANE_W, PANE_H = 902, 602
LEFT_X, RIGHT_X = 44, 974
PANE_Y = 78

CERULEAN = (56, 189, 248)
CRIMSON = (225, 73, 91)
GOLD = (244, 196, 78)
INK_BG = (8, 14, 27)


# ==============================================================================
# 1. CHROME TRANSPARENT RGBA SCREENSHOT HELPER (FOR KINETIC ELEMENTS & STINGERS)
# ==============================================================================
def _chrome_rgba_png(html_str: str, w: int, h: int, out_png: Path):
    """Render HTML with transparent background to RGBA PNG via headless Chrome."""
    hf = out_png.with_suffix(".html")
    hf.write_text(html_str, encoding="utf8")
    try:
        subprocess.check_call([
            CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
            "--default-background-color=00000000",
            f"--window-size={w},{h}", f"--screenshot={out_png}", f"file://{hf}",
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        hf.unlink(missing_ok=True)


# ==============================================================================
# 2. CURATE MOTION-GRAPHIC TOPICS + EXACT IMPACT STINGER CUES (GPT-4o)
# ==============================================================================
def curate_motion_script_v5(show: dict, tx: dict, max_audio_sec: float, cache_path: Path, force: bool = False) -> dict:
    """Curate kinetic Ping-Pong topics (each with giant Swiss Hero Numeral, 2 distinct visuals,
    4 kinetic lines) PLUS exact graphic-novel impact stingers (BAM!, POW!, WHAM!, $15M!, etc.)
    synced to exact Whisper word timestamps."""
    if cache_path.exists() and not force:
        return json.loads(cache_path.read_text(encoding="utf8"))

    dur = min(float(tx["duration_sec"]), max_audio_sec)
    segs = [s for s in (tx.get("segments") or []) if float(s["start"]) < dur + 2.0]
    avail_covers = v3.list_available_covers()

    # Chunk into ~15-minute blocks (or single block for short pilot tests!)
    chunk_span = 900.0
    n_chunks = max(1, int(math.ceil(dur / chunk_span)))
    all_topics = []
    all_stingers = []

    for ci in range(n_chunks):
        t_lo = 8.0 if ci == 0 else ci * chunk_span
        t_hi = min(dur, (ci + 1) * chunk_span)
        if t_hi - t_lo < 20.0:
            continue
        c_segs = [s for s in segs if t_lo - 5.0 <= float(s["start"]) <= t_hi + 5.0]
        tx_blob = "\n".join(f"[{s['start']:.1f}s] {s['text']}" for s in c_segs)
        if len(tx_blob) > 36000:
            tx_blob = tx_blob[:36000]

        span = t_hi - t_lo
        n_topics = max(2, min(8, int(round(span / (48.0 if dur <= 180.0 else 135.0)))))
        n_stingers = max(3, min(14, int(round(span / (24.0 if dur <= 180.0 else 75.0)))))

        prompt = f"""You are the Motion-Graphics Film Director for "The Four-Color Vault" (V5 — Graphic Novel in Motion), inspired by Saul Bass, Swiss International Typography, and Into the Spider-Verse.

EPISODE: {show['code']} — {show['title']} (Window: {t_lo:.1f}s to {t_hi:.1f}s)
DESIGN:
1. EXACTLY {n_topics} KINETIC PING-PONG TOPICS covering continuously from {t_lo:.1f}s to {t_hi:.1f}s with ZERO gaps.
   - Each topic has a BOLD Swiss Hero Display Stat/Year (`hero_stat`, max 7 chars — e.g. "$15M", "1938", "66%", "99.9%", "1942", "85%", "KAL-EL", "N=1", "0.1%").
   - Each topic has 4 PUNCHY kinetic Swiss lines (`bullets`, max 68 chars each — sharp graphic-novel editorial captions, NOT dull corporate prose!) with exact `t_sec` from the transcript.
   - Each topic has TWO DIFFERENT real visual exhibits (`exhibit_1` for Phase A on RIGHT; `exhibit_2` for Phase B Ping-Pong Flip on LEFT!).
   - AT LEAST 85% of exhibits MUST be real images ("archival_photo" from English Wikipedia OR "comic_cover" from our verified vault: {", ".join(avail_covers)}).
   - Provide 2-3 exact English Wikipedia article titles in `wiki_articles` for every `archival_photo` (e.g., "Jim Simons", "Great Sphinx of Giza", "Andy Warhol", "Roy Lichtenstein", "The Night Watch", "Jerry Siegel", "Joe Shuster", "Jack Kirby", "Attack on Pearl Harbor", "Walter Benjamin", "New York Stock Exchange", "Caravaggio", "Gordon (slave)", "Maus", "Barefoot Gen") plus fallback stat rows.

2. EXACTLY {n_stingers} GRAPHIC-NOVEL ONOMATOPOEIA / IMPACT STINGERS (`stingers`):
   - Triggered at the EXACT float second (`t_sec`) in the transcript when the hosts drop a shock number, punchline, roast, or comic-book mic-drop!
   - `word`: Short punchy comic-book impact text (1-2 words, ALL CAPS, max 13 chars): mix classic comic onomatopoeia ("BAM!", "POW!", "WHAM!", "SMACK!", "BOOM!", "ZAP!", "CRACK!") with high-impact kinetic callouts ("$15 MILLION!", "150,000,000×!", "66% RETURN!", "99.9% GONE!", "MIC DROP!", "STAY IN LANE!", "PURE SIGNAL!").
   - `color`: "gold" | "crimson" | "cerulean"
   - `side`: "left" | "right" | "center" (place near the visual/gutter energy!)
   - Space stingers at least 14 seconds apart so every hit lands with cinematic punch!

CANON SPELLING: Gregory D. Goyins / Mr. Goyins / Goyins, Kal-El, Übermensch, Ma'at, Krazy Kat, Siegel & Shuster, Jack Kirby, Jim Simons, Medallion Renaissance, Whitfield University, Panel Profits, The Comic Book Stock Exchange.

Return ONLY valid JSON:
{{
  "topics": [
    {{
      "start_sec": {t_lo:.1f}, "end_sec": {min(t_hi, t_lo + span/n_topics):.1f},
      "topic_tab": "SHORT TAB (2-3 WORDS)",
      "hero_stat": "$15M",
      "kicker": "SECTION KICKER",
      "headline": "Bold Kinetic Headline (max 44 chars)",
      "bullets": [
        {{"tag": "SIGNAL", "text": "Punchy kinetic line (max 68 chars).", "t_sec": {t_lo:.1f}}},
        {{"tag": "FACT", "text": "...", "t_sec": {t_lo + 10.0:.1f}}},
        {{"tag": "FLIP", "text": "...", "t_sec": {t_lo + 22.0:.1f}}},
        {{"tag": "PUNCH", "text": "...", "t_sec": {t_lo + 34.0:.1f}}}
      ],
      "exhibit_1": {{"visual_type": "archival_photo | comic_cover | data_chart", "visual_caption": "Crisp 1-line caption.", "wiki_articles": [], "cover_file": "", "chart_title": "", "bars": [], "hero_value": "", "hero_label": "", "rows": []}},
      "exhibit_2": {{"visual_type": "comic_cover | archival_photo | data_chart", "visual_caption": "Crisp 1-line caption.", "wiki_articles": [], "cover_file": "", "chart_title": "", "bars": [], "hero_value": "", "hero_label": "", "rows": []}}
    }}
  ],
  "stingers": [
    {{"t_sec": {t_lo + 15.0:.1f}, "word": "BAM!", "sub": "OPTIONAL 2-WORD SUBTAG", "color": "gold", "side": "center"}}
  ]
}}

TRANSCRIPT:
{tx_blob}
"""
        body = json.dumps({
            "model": "gpt-4o",
            "temperature": 0.3,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": "You are a bold comic-book documentary motion director returning strict JSON."},
                {"role": "user", "content": prompt},
            ],
        }).encode("utf8")
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=body,
            method="POST",
            headers={"Authorization": f"Bearer {OPENAI_KEY}", "Content-Type": "application/json"},
        )
        print(f"[V5 CURATE] Designing {n_topics} kinetic topics + {n_stingers} comic impact stingers ({t_lo:.0f}s..{t_hi:.0f}s)...", flush=True)
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw = json.loads(resp.read().decode("utf8"))
        parsed = json.loads(raw["choices"][0]["message"]["content"])
        all_topics.extend(parsed.get("topics") or [])
        all_stingers.extend(parsed.get("stingers") or [])

    def _resolve_ex(ex: dict) -> dict:
        ex = dict(ex or {})
        ex["visual_caption"] = v4.fix_v4_spelling(str(ex.get("visual_caption", "")).strip())[:130]
        vt = str(ex.get("visual_type", "archival_photo")).strip()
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
        return ex

    cleaned_topics = []
    for i, tp in enumerate(all_topics):
        tp["topic_tab"] = v4.fix_v4_spelling(str(tp.get("topic_tab", f"TOPIC {i+1:02d}")).strip().upper())[:24]
        tp["hero_stat"] = v4.fix_v4_spelling(str(tp.get("hero_stat", f"0{i+1}")).strip().upper())[:10]
        tp["kicker"] = v4.fix_v4_spelling(str(tp.get("kicker", "THE FOUR-COLOR VAULT")).strip().upper())[:44]
        tp["headline"] = v4.fix_v4_spelling(str(tp.get("headline", "")).strip())[:52]

        s0 = 8.0 if i == 0 else float(cleaned_topics[-1]["end_sec"])
        raw_e = float(tp.get("end_sec", s0 + (dur - 8.0) / max(1, len(all_topics))))
        min_span = 22.0 if dur <= 180.0 else 50.0
        s1 = dur if i == len(all_topics) - 1 else max(s0 + min_span, min(dur - 15.0, raw_e))
        tp["start_sec"] = round(s0, 2)
        tp["end_sec"] = round(s1, 2)

        raw_b = tp.get("bullets") or []
        buls = []
        sp = max(12.0, s1 - s0)
        for bi in range(4):
            b = raw_b[bi] if bi < len(raw_b) else {"tag": f"BEAT {bi+1}", "text": tp["headline"]}
            bt = s0 if bi == 0 else float(b.get("t_sec", s0 + sp * bi / 4.0))
            if bi > 0:
                bt = max(buls[-1]["t_sec"] + 3.0, min(s1 - (4 - bi) * 2.5, bt))
            buls.append({
                "tag": v4.fix_v4_spelling(str(b.get("tag", f"BEAT {bi+1}")).strip().upper())[:12],
                "text": v4.fix_v4_spelling(str(b.get("text", "")).strip())[:80],
                "t_sec": round(bt, 2),
            })
        tp["bullets"] = buls
        tp["exhibit_1"] = _resolve_ex(tp.get("exhibit_1"))
        tp["exhibit_2"] = _resolve_ex(tp.get("exhibit_2"))
        cleaned_topics.append(tp)

    # Deduplicate & space stingers cleanly
    cleaned_stingers = []
    for st in sorted(all_stingers, key=lambda x: float(x.get("t_sec", 0))):
        ts = float(st.get("t_sec", 0))
        if ts < 10.0 or ts > dur - 3.0:
            continue
        if cleaned_stingers and ts - cleaned_stingers[-1]["t_sec"] < 11.0:
            continue
        cleaned_stingers.append({
            "t_sec": round(ts, 2),
            "word": v4.fix_v4_spelling(str(st.get("word", "BAM!")).strip().upper())[:16],
            "sub": v4.fix_v4_spelling(str(st.get("sub", "")).strip().upper())[:22],
            "color": st.get("color", "gold") if st.get("color") in ("gold", "crimson", "cerulean") else "gold",
            "side": st.get("side", "center") if st.get("side") in ("left", "right", "center") else "center",
        })

    out = {"topics": cleaned_topics, "stingers": cleaned_stingers}
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(json.dumps(out, indent=2), encoding="utf8")
    print(f"[V5 CURATE] Ready: {len(cleaned_topics)} kinetic topics ({len(cleaned_topics)*2} exhibits) + {len(cleaned_stingers)} comic stingers!", flush=True)
    return out


# ==============================================================================
# 3. RENDER LAYER ASSETS (HEADER SHELL, SWISS TYPOGRAPHY PANELS, STINGERS, KEN BURNS)
# ==============================================================================
def render_v5_stage_shell(show: dict, out_png: Path) -> Image.Image:
    """Render the clean 1920x696 V5 Four-Color architectural top shell (header + grid backdrop)."""
    html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {W}px; height: {TOP_H}px; overflow: hidden;
  background: radial-gradient(circle at 20% 25%, #101d38 0%, #091121 55%, #050912 100%);
  color: #f4f7fc; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}}
/* Subtle Swiss architectural grid lines (NOT Ben-Day dots — pure museum drafting elegance!) */
.swiss-grid {{
  position: absolute; inset: 58px 0 0 0; pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(148,163,184,0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(148,163,184,0.045) 1px, transparent 1px);
  background-size: 64px 64px;
}}
.reg-strip {{ height: 4px; width: 100%; display: flex; }}
.reg-c {{ flex: 1; background: #38bdf8; }}
.reg-m {{ flex: 1; background: #e1495b; }}
.reg-y {{ flex: 1; background: #f4c44e; }}
.reg-k {{ flex: 1; background: #1e293b; }}
.hdr {{
  height: 54px; background: rgba(5, 9, 18, 0.96);
  border-bottom: 1px solid rgba(244, 196, 78, 0.28);
  display: flex; align-items: center; justify-content: space-between; padding: 0 44px;
}}
.hdr-l {{ font-size: 17px; font-weight: 800; letter-spacing: 0.16em; color: #f4c44e; }}
.hdr-l span {{ color: #7e93b3; font-weight: 500; }}
.hdr-c {{
  font-size: 13px; font-weight: 700; letter-spacing: 0.14em; color: #ffffff;
  background: linear-gradient(90deg, rgba(56,189,248,0.18), rgba(225,73,91,0.18));
  border: 1px solid rgba(244, 196, 78, 0.45);
  border-radius: 999px; padding: 4px 18px;
}}
.hdr-r {{ font-size: 15px; color: #94a8c7; letter-spacing: 0.08em; }}
</style></head><body>
  <div class="reg-strip"><div class="reg-c"></div><div class="reg-m"></div><div class="reg-y"></div><div class="reg-k"></div></div>
  <div class="hdr">
    <div class="hdr-l">THE FOUR-COLOR VAULT <span>· PANEL PROFITS</span></div>
    <div class="hdr-c">{html_mod.escape(show['badge'])}</div>
    <div class="hdr-r">{html_mod.escape(show['top_right'])}</div>
  </div>
  <div class="swiss-grid"></div>
</body></html>"""
    v3._chrome_screenshot(html_doc, W, TOP_H, out_png)
    return Image.open(out_png).convert("RGB")


def render_swiss_text_panel_png(show: dict, tp: dict, topic_idx: int, active_bi: int, is_phase_b: bool, out_png: Path) -> Image.Image:
    """Render a killer 902x602 Swiss-Typography editorial panel with giant display hero numeral,
    diagonal Swiss accent slash, glowing Topic Tab, and Cerulean active beat illumination."""
    if out_png.exists() and out_png.stat().st_size > 8000:
        return Image.open(out_png).convert("RGB")
    buls = tp["bullets"]
    b_rows = []
    for bi, b in enumerate(buls):
        cls = "bp-row active" if bi == active_bi else ("bp-row done" if bi < active_bi else "bp-row")
        b_rows.append(f"""
        <div class="{cls}">
          <div class="bp-bar"></div>
          <div class="bp-num">{bi+1:02d}</div>
          <div class="bp-content">
            <div class="bp-tag">{html_mod.escape(b['tag'])}</div>
            <div class="bp-txt">{html_mod.escape(b['text'])}</div>
          </div>
        </div>""")
    tab_cls = "topic-tab new-lit" if not is_phase_b else "topic-tab flip-lit"
    html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {PANE_W}px; height: {PANE_H}px; overflow: hidden;
  background: linear-gradient(155deg, #0d1930 0%, #081020 65%, #060b16 100%);
  color: #f4f7fc; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  position: relative;
}}
.frame {{
  width: 100%; height: 100%; border-radius: 14px; padding: 20px 24px 15px 24px;
  border: 1.5px solid {'rgba(244,196,78,0.42)' if is_phase_b else 'rgba(56,189,248,0.48)'};
  display: flex; flex-direction: column; justify-content: space-between;
  position: relative; overflow: hidden;
}}
/* Oversized Swiss International Typography Display Numeral Watermark */
.swiss-num {{
  position: absolute; right: 14px; top: -18px;
  font-size: 162px; font-weight: 900; letter-spacing: -0.05em; line-height: 1;
  color: transparent;
  -webkit-text-stroke: 2px rgba(244, 196, 78, 0.14);
  pointer-events: none; user-select: none;
}}
/* Bold Diagonal Swiss Color Slash in top-right corner */
.swiss-slash {{
  position: absolute; top: 0; right: 0; width: 120px; height: 10px;
  background: linear-gradient(90deg, #38bdf8 0%, #e1495b 50%, #f4c44e 100%);
}}
.top-meta {{ display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; position: relative; z-index: 2; }}
.topic-tab {{
  font-size: 12px; font-weight: 800; letter-spacing: 0.16em; padding: 5px 14px; border-radius: 5px; text-transform: uppercase;
}}
.topic-tab.new-lit {{
  color: #ffffff; background: linear-gradient(90deg, rgba(56,189,248,0.36), rgba(225,73,91,0.22));
  border: 1.5px solid #38bdf8; box-shadow: 0 0 18px rgba(56,189,248,0.42);
}}
.topic-tab.flip-lit {{
  color: #091121; background: #f4c44e; border: 1.5px solid #fde68a;
  box-shadow: 0 0 16px rgba(244,196,78,0.45);
}}
.stat-badge {{
  font-size: 18px; font-weight: 900; letter-spacing: 0.06em; color: #f4c44e;
  background: rgba(244,196,78,0.10); border: 1px solid rgba(244,196,78,0.42);
  padding: 3px 12px; border-radius: 6px;
}}
.kicker-row {{ display: flex; align-items: center; gap: 10px; margin-bottom: 5px; position: relative; z-index: 2; }}
.k-bar {{ width: 6px; height: 18px; background: #e1495b; border-radius: 2px; }}
.kicker {{ font-size: 13px; font-weight: 800; letter-spacing: 0.18em; color: #f08290; }}
.headline {{
  font-size: 33px; font-weight: 800; letter-spacing: -0.02em; color: #ffffff;
  line-height: 1.12; margin-bottom: 12px; position: relative; z-index: 2; max-width: 92%;
}}
.bp-list {{ display: flex; flex-direction: column; gap: 9px; flex: 1; justify-content: center; position: relative; z-index: 2; }}
.bp-row {{
  display: flex; align-items: center; gap: 14px; padding: 11px 16px 11px 14px; border-radius: 9px;
  background: rgba(11, 20, 38, 0.52); border: 1px solid rgba(100, 124, 160, 0.16);
}}
.bp-row.done {{ background: rgba(11, 20, 38, 0.68); border-color: rgba(56, 189, 248, 0.22); }}
.bp-row.active {{
  background: linear-gradient(90deg, rgba(56, 189, 248, 0.28) 0%, rgba(56, 189, 248, 0.11) 66%, rgba(56, 189, 248, 0.02) 100%);
  border: 1.5px solid #38bdf8;
  box-shadow: 0 0 24px rgba(56, 189, 248, 0.28), inset 0 0 18px rgba(56, 189, 248, 0.12);
}}
.bp-bar {{ width: 5px; align-self: stretch; border-radius: 2px; background: rgba(100, 122, 156, 0.24); }}
.bp-row.done .bp-bar {{ background: rgba(56, 189, 248, 0.45); }}
.bp-row.active .bp-bar {{ background: #38bdf8; box-shadow: 0 0 14px #38bdf8; }}
.bp-num {{ font-size: 20px; font-weight: 800; color: #4c6080; min-width: 28px; font-variant-numeric: tabular-nums; }}
.bp-row.done .bp-num {{ color: #6ca0be; }}
.bp-row.active .bp-num {{ color: #7dd3fc; }}
.bp-tag {{ font-size: 11px; font-weight: 800; letter-spacing: 0.16em; color: #5f7596; margin-bottom: 2px; }}
.bp-row.done .bp-tag {{ color: #7aa3be; }}
.bp-row.active .bp-tag {{ color: #38bdf8; }}
.bp-txt {{ font-size: 20px; font-weight: 500; color: #6e83a4; line-height: 1.24; }}
.bp-row.done .bp-txt {{ color: #a7b8d0; }}
.bp-row.active .bp-txt {{ color: #ffffff; font-weight: 600; }}
.foot {{
  font-size: 12px; color: #768bad; padding-top: 8px; border-top: 1px solid rgba(148, 163, 184, 0.18);
  display: flex; justify-content: space-between; position: relative; z-index: 2;
}}
.foot b {{ color: #f4c44e; font-weight: 700; }}
</style></head><body>
  <div class="frame">
    <div class="swiss-slash"></div>
    <div class="swiss-num">{html_mod.escape(tp['hero_stat'])}</div>
    <div>
      <div class="top-meta">
        <div class="{tab_cls}">TOPIC {topic_idx+1:02d} · {html_mod.escape(tp['topic_tab'])}</div>
        <div class="stat-badge">{html_mod.escape(tp['hero_stat'])}</div>
      </div>
      <div class="kicker-row"><div class="k-bar"></div><div class="kicker">{html_mod.escape(tp['kicker'])}</div></div>
      <div class="headline">{html_mod.escape(tp['headline'])}</div>
    </div>
    <div class="bp-list">{''.join(b_rows)}</div>
    <div class="foot"><span><b>{html_mod.escape(show['book_credit'])}</b> · By Gregory D. Goyins</span><span>ComicBookStockExchange.com</span></div>
  </div>
</body></html>"""
    v3._chrome_screenshot(html_doc, PANE_W, PANE_H, out_png)
    return Image.open(out_png).convert("RGB")


def render_exhibit_chrome_card_png(ex: dict, out_png: Path) -> tuple[Image.Image, Image.Image | None, tuple[int, int, int, int] | None]:
    """Render the 902x602 museum/comic exhibit frame.
    If the exhibit has a real image (archival_photo or comic_cover), ALSO return a pre-prepared
    high-res 24fps Ken Burns motion canvas + exact inner viewport box so the image moves smoothly
    at 24fps inside the crisp museum frame!"""
    has_img = ex.get("visual_type") in ("archival_photo", "comic_cover") and ex.get("resolved_image") and Path(ex["resolved_image"]).exists()

    if has_img:
        badge = html_mod.escape(ex.get("wiki_title") or ("VERIFIED ARCHIVAL COVER" if ex["visual_type"] == "comic_cover" else "ARCHIVAL EXHIBIT"))
        cap = html_mod.escape(ex.get("visual_caption", ""))
        if not (out_png.exists() and out_png.stat().st_size > 6000):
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
  border: 1.5px solid rgba(244, 196, 78, 0.42);
  display: flex; flex-direction: column; justify-content: space-between;
}}
.ex-title {{
  font-size: 15px; font-weight: 800; letter-spacing: 0.15em; color: #f4c44e;
  text-transform: uppercase; border-bottom: 1px solid rgba(244, 196, 78, 0.28); padding-bottom: 8px;
}}
.viewport {{
  height: 468px; margin: 10px 0; border-radius: 8px; background: #04070f;
  border: 1px solid rgba(148, 163, 184, 0.24);
}}
.cap {{
  font-size: 16px; color: #d1dcf0; line-height: 1.3;
  border-top: 1px solid rgba(140, 165, 200, 0.18); padding-top: 8px;
}}
</style></head><body>
  <div class="card">
    <div class="ex-title">{badge}</div>
    <div class="viewport"></div>
    <div class="cap">{cap}</div>
  </div>
</body></html>"""
            v3._chrome_screenshot(html_doc, PANE_W, PANE_H, out_png)

        frame_img = Image.open(out_png).convert("RGB")
        # Exact viewport inside 902x602 card: x=24..878 (w=854), y=56..522 (h=466)
        vp_box = (24, 56, 854, 466)
        vp_w, vp_h = vp_box[2], vp_box[3]

        # Build rich Ken Burns overscan source canvas (1.22x viewport size = 1042 x 568)
        src = Image.open(ex["resolved_image"]).convert("RGB")
        os_w, os_h = int(round(vp_w * 1.22)), int(round(vp_h * 1.22))
        if ex["visual_type"] == "comic_cover":
            # Comic covers: rich color-echo blurred backdrop + full sharp uncropped cover floating inside!
            bg = src.resize((os_w, os_h), Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(radius=24))
            bg = Image.blend(bg, Image.new("RGB", (os_w, os_h), (6, 10, 20)), 0.62)
            cov = src.copy()
            cov.thumbnail((int(os_w * 0.64), int(os_h * 0.90)), Image.Resampling.LANCZOS)
            cx = (os_w - cov.width) // 2
            cy = (os_h - cov.height) // 2
            # Crisp dark shadow behind comic cover
            d = ImageDraw.Draw(bg)
            d.rectangle([cx + 10, cy + 10, cx + cov.width + 10, cy + cov.height + 10], fill=(3, 6, 12))
            d.rectangle([cx - 2, cy - 2, cx + cov.width + 1, cy + cov.height + 1], outline=GOLD, width=2)
            bg.paste(cov, (cx, cy))
            kb_canvas = bg
        else:
            # Fine-art paintings & archival photos: aspect-fill cleanly if landscape-ish, or gallery-matte if very tall portrait
            src_ar = src.width / max(1, src.height)
            dst_ar = os_w / os_h
            if src_ar >= 1.05:
                # Aspect-fill for lush full-bleed Ken Burns museum pan!
                if src_ar > dst_ar:
                    nh = os_h
                    nw = int(round(nh * src_ar))
                else:
                    nw = os_w
                    nh = int(round(nw / src_ar))
                resized = src.resize((nw, nh), Image.Resampling.LANCZOS)
                x0 = (nw - os_w) // 2
                y0 = (nh - os_h) // 2
                kb_canvas = resized.crop((x0, y0, x0 + os_w, y0 + os_h))
            else:
                # Portrait painting/photo: museum blurred dark matte + full painting crisp center
                bg = src.resize((os_w, os_h), Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(radius=26))
                bg = Image.blend(bg, Image.new("RGB", (os_w, os_h), (6, 10, 20)), 0.70)
                art = src.copy()
                art.thumbnail((int(os_w * 0.78), int(os_h * 0.92)), Image.Resampling.LANCZOS)
                ax, ay = (os_w - art.width) // 2, (os_h - art.height) // 2
                bg.paste(art, (ax, ay))
                kb_canvas = bg

        return frame_img, kb_canvas, vp_box

    # Non-image exhibit (data_chart / formula / stat): render crisp 902x602 Chrome card
    if not (out_png.exists() and out_png.stat().st_size > 6000):
        vis_html = v3._build_visual_html_v3(ex)
        html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{ width: {PANE_W}px; height: {PANE_H}px; overflow: hidden; background: #070d1b; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #f4f7fc; }}
.exhibit-card {{
  width: 100%; height: 100%; border-radius: 14px;
  background: linear-gradient(180deg, #0d1930 0%, #070d1b 100%);
  border: 1.5px solid rgba(244, 196, 78, 0.42); padding: 20px 26px 16px 26px;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.exhibit-main {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; }}
.ex-title {{ font-size: 16px; font-weight: 800; letter-spacing: 0.15em; color: #f4c44e; text-transform: uppercase; border-bottom: 1px solid rgba(244,196,78,0.28); padding-bottom: 9px; }}
.exhibit-cap {{ margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(140,165,200,0.18); font-size: 16px; color: #cbd7ea; }}
.bars-wrap {{ display: flex; flex-direction: column; gap: 18px; margin: auto 0; }}
.bar-meta {{ display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 19px; }}
.bar-lbl {{ color: #dce6f5; font-weight: 500; }}
.bar-val {{ color: #f4c44e; font-weight: 800; }}
.bar-track {{ height: 20px; background: rgba(255,255,255,0.08); border-radius: 6px; overflow: hidden; }}
.bar-fill {{ height: 100%; background: linear-gradient(90deg, #0284c7, #38bdf8); border-radius: 6px; }}
.bar-fill.hi {{ background: linear-gradient(90deg, #d97706, #f4c44e); box-shadow: 0 0 14px rgba(244,196,78,0.55); }}
.scale-note {{ font-size: 12px; letter-spacing: 0.14em; color: #7e93b3; }}
.hero-box {{ margin: 14px 0; padding: 24px 18px; text-align: center; border-radius: 10px; background: radial-gradient(circle at center, rgba(244,196,78,0.18) 0%, rgba(6,11,23,0.92) 78%); border: 1px solid rgba(244,196,78,0.45); }}
.hero-val {{ font-size: 52px; font-weight: 800; color: #f4c44e; }}
.hero-lbl {{ font-size: 20px; color: #ffffff; margin-top: 6px; }}
.stats-wrap {{ display: flex; flex-direction: column; gap: 10px; margin-bottom: auto; }}
.stat-row {{ display: flex; justify-content: space-between; align-items: center; padding: 11px 16px; border-radius: 8px; background: rgba(255,255,255,0.045); border-left: 4px solid #e1495b; }}
.stat-k {{ font-size: 17px; color: #aebed6; }}
.stat-v {{ font-size: 19px; font-weight: 700; color: #ffffff; }}
</style></head><body>{vis_html}</body></html>"""
        v3._chrome_screenshot(html_doc, PANE_W, PANE_H, out_png)
    return Image.open(out_png).convert("RGB"), None, None


def render_comic_stinger_rgba(word: str, sub: str, color_key: str, out_png: Path) -> Image.Image:
    """Render an authentic inked comic-book onomatopoeia splat (modeled directly on the
    hand-inked POW! / BOOM! jacket reference: explosive B&W radial speedlines + jagged
    white/black impact burst + tight die-cut black-and-white contoured bold block lettering!)."""
    if out_png.exists() and out_png.stat().st_size > 4000:
        return Image.open(out_png).convert("RGBA")
    pal = {
        "crimson": ("#FF3B2F", "#FF6B5E", "#FFFFFF"),
        "gold": ("#F5B82E", "#FFE074", "#FFFFFF"),
        "cerulean": ("#29B6F6", "#7DD3FC", "#FFFFFF"),
    }[color_key]
    fill_main, fill_hi, outline_white = pal
    sw, sh = 640, 340
    cx, cy = sw // 2, sh // 2
    fsz = 86 if len(word) <= 5 else (70 if len(word) <= 8 else (56 if len(word) <= 12 else 46))

    # Build 48 authentic hand-inked radial speedlines (alternating long/short sharp wedges)
    rays = []
    for k in range(48):
        ang = (2.0 * math.pi * k) / 48.0
        r_in = 58 + (k % 3) * 14
        r_out = 152 + ((k * 37) % 135)
        da = 0.022 if (k % 2 == 0) else 0.013
        x1, y1 = cx + r_in * math.cos(ang - da), cy + r_in * math.sin(ang - da) * 0.62
        x2, y2 = cx + r_out * math.cos(ang), cy + r_out * math.sin(ang) * 0.62
        x3, y3 = cx + r_in * math.cos(ang + da), cy + r_in * math.sin(ang + da) * 0.62
        col = "#06080F" if (k % 3 != 0) else "#F8FAFC"
        rays.append(f'<polygon points="{x1:.1f},{y1:.1f} {x2:.1f},{y2:.1f} {x3:.1f},{y3:.1f}" fill="{col}" opacity="0.94"/>')

    # Sharp jagged white-with-thick-black-ink comic explosion spikes behind the lettering
    spikes = []
    n_sp = 20
    for k in range(n_sp * 2):
        ang = (2.0 * math.pi * k) / (n_sp * 2)
        if k % 2 == 0:
            rx = 225 + ((k * 29) % 58)
            ry = 112 + ((k * 19) % 36)
        else:
            rx = 118 + ((k * 13) % 24)
            ry = 60 + ((k * 11) % 16)
        px = cx + rx * math.cos(ang)
        py = cy + ry * math.sin(ang)
        spikes.append(f"{px:.1f},{py:.1f}")
    spike_pts = " ".join(spikes)

    sub_html = (
        f'<div class="sub">{html_mod.escape(sub)}</div>' if sub else ""
    )
    html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {sw}px; height: {sh}px; overflow: hidden; background: transparent;
  display: flex; align-items: center; justify-content: center;
  font-family: "Impact", "Arial Black", "Helvetica Neue", sans-serif;
}}
.wrap {{ position: relative; width: {sw}px; height: {sh}px; display: flex; align-items: center; justify-content: center; }}
svg.burst {{
  position: absolute; inset: 0; width: 100%; height: 100%;
  filter: drop-shadow(7px 9px 0px rgba(4, 6, 12, 0.96));
}}
.letter-wrap {{
  position: relative; z-index: 3; text-align: center;
  transform: rotate(-6deg) skewX(-10deg);
}}
/* Layered SVG text gives exact die-cut thick black contour -> crisp white halo -> punchy comic-red/gold fill! */
svg.word-svg {{
  overflow: visible; display: block; margin: 0 auto;
  filter: drop-shadow(6px 7px 0px #06080F);
}}
.sub {{
  margin-top: -6px; display: inline-block; padding: 3px 14px;
  background: #06080F; color: #FFFFFF; font-family: "Helvetica Neue", sans-serif;
  font-size: 14px; font-weight: 900; letter-spacing: 0.18em;
  border: 2.5px solid {outline_white};
  box-shadow: 4px 4px 0px #06080F;
}}
</style></head><body>
  <div class="wrap">
    <svg class="burst" viewBox="0 0 {sw} {sh}" xmlns="http://www.w3.org/2000/svg">
      <!-- B&W Hand-Inked Radial Speedlines -->
      <g>{''.join(rays)}</g>
      <!-- Sharp White-with-Black-Ink Jagged Impact Flash -->
      <polygon points="{spike_pts}" fill="#FFFFFF" stroke="#06080F" stroke-width="9" stroke-linejoin="miter"/>
      <polygon points="{spike_pts}" fill="none" stroke="#06080F" stroke-width="3" stroke-linejoin="miter" transform="translate({cx},{cy}) scale(0.84) translate({-cx},{-cy})" opacity="0.22"/>
    </svg>
    <div class="letter-wrap">
      <svg class="word-svg" width="540" height="{int(fsz*1.45)}" viewBox="0 0 540 {int(fsz*1.45)}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="{fill_hi}"/>
            <stop offset="48%" stop-color="{fill_main}"/>
            <stop offset="100%" stop-color="{fill_main}"/>
          </linearGradient>
        </defs>
        <!-- Outer thick black die-cut ink sticker edge -->
        <text x="270" y="{int(fsz*1.08)}" text-anchor="middle" font-family="Impact, 'Arial Black', 'Helvetica Neue', sans-serif" font-weight="900" font-size="{fsz}" letter-spacing="2"
              fill="#06080F" stroke="#06080F" stroke-width="26" stroke-linejoin="round">{html_mod.escape(word)}</text>
        <!-- Crisp white inner contour ring (matches POW!/BOOM! jacket) -->
        <text x="270" y="{int(fsz*1.08)}" text-anchor="middle" font-family="Impact, 'Arial Black', 'Helvetica Neue', sans-serif" font-weight="900" font-size="{fsz}" letter-spacing="2"
              fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round">{html_mod.escape(word)}</text>
        <!-- Bold black letter keyline -->
        <text x="270" y="{int(fsz*1.08)}" text-anchor="middle" font-family="Impact, 'Arial Black', 'Helvetica Neue', sans-serif" font-weight="900" font-size="{fsz}" letter-spacing="2"
              fill="#06080F" stroke="#06080F" stroke-width="7" stroke-linejoin="round">{html_mod.escape(word)}</text>
        <!-- Vivid comic-ink letter fill -->
        <text x="270" y="{int(fsz*1.08)}" text-anchor="middle" font-family="Impact, 'Arial Black', 'Helvetica Neue', sans-serif" font-weight="900" font-size="{fsz}" letter-spacing="2"
              fill="url(#gfill)">{html_mod.escape(word)}</text>
      </svg>
      {sub_html}
    </div>
  </div>
</body></html>"""
    _chrome_rgba_png(html_doc, sw, sh, out_png)
    return Image.open(out_png).convert("RGBA")


def ken_burns_crop(kb_canvas: Image.Image, vp_w: int, vp_h: int, progress: float, mode: int) -> Image.Image:
    """Compute smooth 24fps Ken Burns camera frame (push-in, pull-back, or lateral museum drift)."""
    os_w, os_h = kb_canvas.size
    # Smooth sinusoidal ease
    u = 0.5 - 0.5 * math.cos(math.pi * max(0.0, min(1.0, progress)))
    m = mode % 4
    if m == 0:    # Slow cinematic push-in (1.00 -> 1.15)
        scale = 1.00 + 0.15 * u
        pan_x = 0.5 + 0.04 * (u - 0.5)
        pan_y = 0.5 - 0.03 * (u - 0.5)
    elif m == 1:  # Slow pull-back reveal (1.15 -> 1.00)
        scale = 1.15 - 0.15 * u
        pan_x = 0.5 - 0.04 * (u - 0.5)
        pan_y = 0.5 + 0.03 * (u - 0.5)
    elif m == 2:  # Museum gallery pan left -> right at slight 1.09x zoom
        scale = 1.09
        pan_x = 0.36 + 0.28 * u
        pan_y = 0.48 + 0.04 * u
    else:         # Museum gallery pan right -> left + slight push
        scale = 1.05 + 0.08 * u
        pan_x = 0.64 - 0.28 * u
        pan_y = 0.52 - 0.04 * u

    cw = max(64, int(round(os_w / scale)))
    ch = max(64, int(round(os_h / scale)))
    # Preserve exact viewport aspect ratio
    if cw / ch > vp_w / vp_h:
        cw = int(round(ch * (vp_w / vp_h)))
    else:
        ch = int(round(cw / (vp_w / vp_h)))
    cw = min(cw, os_w)
    ch = min(ch, os_h)
    x0 = int(round((os_w - cw) * max(0.0, min(1.0, pan_x))))
    y0 = int(round((os_h - ch) * max(0.0, min(1.0, pan_y))))
    return kb_canvas.crop((x0, y0, x0 + cw, y0 + ch)).resize((vp_w, vp_h), Image.Resampling.BILINEAR)


def composite_diagonal_four_color_wipe(prev_buf: np.ndarray, cur_buf: np.ndarray, p: float) -> np.ndarray:
    """Fast vectorized 4-color diagonal comic-panel gutter wipe across 1920x696 in 0.45s!"""
    # Sweep edge across x + 0.35*y from -160 to W + 420
    hh, ww, _ = cur_buf.shape
    ys = np.arange(hh, dtype=np.float32)[:, None] * 0.35
    xs = np.arange(ww, dtype=np.float32)[None, :]
    coord = xs + ys
    front = -180.0 + p * (ww + hh * 0.35 + 360.0)
    dist = front - coord  # >0 = already revealed (cur_buf), <0 = prev_buf

    out = np.where(dist[:, :, None] >= 0, cur_buf, prev_buf).copy()
    # Sleek 4-color ink slash band riding the wipe edge (width ~72px)
    m_c = (dist >= -18) & (dist < 6)
    m_m = (dist >= 6) & (dist < 30)
    m_g = (dist >= 30) & (dist < 54)
    m_k = (dist >= 54) & (dist < 66)
    out[m_c] = CERULEAN
    out[m_m] = CRIMSON
    out[m_g] = GOLD
    out[m_k] = (6, 10, 20)
    return out


# ==============================================================================
# 4. 24FPS TOP STAGE MOTION RENDERER
# ==============================================================================
def render_v5_motion_top_stage(
    show: dict,
    script_v5: dict,
    title_png: Path,
    time_offset: float,
    total_dur: float,
    out_mp4: Path,
    work_dir: Path,
    fps: int = 24,
):
    """Render full 24fps living Top Stage (1920x696):
    - Ken Burns camera drift on every painting & comic cover
    - Kinetic Swiss typography panel with Ping-Pong left/right flips
    - 4-color diagonal comic-panel gutter wipes
    - Elastic spring-physics comic impact stingers (BAM! / POW! / WHAM! / $15M!) with micro-shake!"""
    assets_dir = work_dir / "v5_assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    shell_img = render_v5_stage_shell(show, assets_dir / "stage_shell.png")
    shell_np = np.ascontiguousarray(np.array(shell_img, dtype=np.uint8))
    title_img = Image.open(title_png).convert("RGB").resize((W, TOP_H), Image.Resampling.LANCZOS)
    title_np = np.ascontiguousarray(np.array(title_img, dtype=np.uint8))

    topics = script_v5["topics"]
    stingers_raw = script_v5["stingers"]

    # Pre-render all Swiss panels, Exhibit frames/Ken Burns canvases, and Stinger RGBA graphics
    print(f"[V5 ASSETS] Preparing {len(topics)} topics & {len(stingers_raw)} comic impact stingers...", flush=True)
    phases = []  # Each phase = dict(t0, t1, is_b, text_states=[(bt, img_np)], ex_frame_np, kb_canvas, vp_box, kb_mode)
    title_hold = time_offset + 6.0

    for ti, tp in enumerate(topics):
        buls = tp["bullets"]
        s0 = max(title_hold, float(tp["start_sec"]) + time_offset)
        s1 = min(total_dur, float(tp["end_sec"]) + time_offset)
        t_flip = max(s0 + 5.0, min(s1 - 5.0, float(buls[2]["t_sec"]) + time_offset))

        # Phase A: LEFT = Swiss Text (BP 0, 1) | RIGHT = Ken Burns Exhibit #1
        txt_a0 = np.array(render_swiss_text_panel_png(show, tp, ti, 0, False, assets_dir / f"t{ti:02d}_txt_a0.png"), dtype=np.uint8)
        txt_a1 = np.array(render_swiss_text_panel_png(show, tp, ti, 1, False, assets_dir / f"t{ti:02d}_txt_a1.png"), dtype=np.uint8)
        ex1_f, ex1_kb, ex1_vp = render_exhibit_chrome_card_png(tp["exhibit_1"], assets_dir / f"t{ti:02d}_ex1.png")
        phases.append({
            "t0": s0, "t1": t_flip, "is_b": False,
            "t_b1": float(buls[1]["t_sec"]) + time_offset,
            "txt0": txt_a0, "txt1": txt_a1,
            "ex_frame": np.array(ex1_f, dtype=np.uint8),
            "kb_canvas": ex1_kb, "vp_box": ex1_vp, "kb_mode": ti * 2,
        })

        # Phase B (PING-PONG FLIP): LEFT = Ken Burns Exhibit #2 | RIGHT = Swiss Text (BP 2, 3)
        txt_b0 = np.array(render_swiss_text_panel_png(show, tp, ti, 2, True, assets_dir / f"t{ti:02d}_txt_b0.png"), dtype=np.uint8)
        txt_b1 = np.array(render_swiss_text_panel_png(show, tp, ti, 3, True, assets_dir / f"t{ti:02d}_txt_b1.png"), dtype=np.uint8)
        ex2_f, ex2_kb, ex2_vp = render_exhibit_chrome_card_png(tp["exhibit_2"], assets_dir / f"t{ti:02d}_ex2.png")
        phases.append({
            "t0": t_flip, "t1": s1, "is_b": True,
            "t_b1": float(buls[3]["t_sec"]) + time_offset,
            "txt0": txt_b0, "txt1": txt_b1,
            "ex_frame": np.array(ex2_f, dtype=np.uint8),
            "kb_canvas": ex2_kb, "vp_box": ex2_vp, "kb_mode": ti * 2 + 1,
        })

    if phases:
        phases[-1]["t1"] = total_dur

    # Pre-render Stingers as transparent RGBA PNGs
    stingers = []
    for si, st in enumerate(stingers_raw):
        t_fire = float(st["t_sec"]) + time_offset
        if t_fire < title_hold + 1.0 or t_fire > total_dur - 2.0:
            continue
        rgba = render_comic_stinger_rgba(st["word"], st.get("sub", ""), st["color"], assets_dir / f"stinger_{si:02d}.png")
        cx = int(W * (0.28 if st["side"] == "left" else (0.72 if st["side"] == "right" else 0.50)))
        cy = int(TOP_H * 0.50)
        stingers.append({"t0": t_fire, "dur": 1.45, "rgba": rgba, "cx": cx, "cy": cy})

    def _compose_phase_frame(ph: dict, t_now: float) -> np.ndarray:
        buf = shell_np.copy()
        prog = max(0.0, min(1.0, (t_now - ph["t0"]) / max(0.5, ph["t1"] - ph["t0"])))
        txt_np = ph["txt1"] if t_now >= ph["t_b1"] else ph["txt0"]

        ex_np = ph["ex_frame"].copy()
        if ph["kb_canvas"] is not None and ph["vp_box"] is not None:
            vx, vy, vw, vh = ph["vp_box"]
            kb_img = ken_burns_crop(ph["kb_canvas"], vw, vh, prog, ph["kb_mode"])
            ex_np[vy:vy + vh, vx:vx + vw] = np.array(kb_img, dtype=np.uint8)

        if not ph["is_b"]:
            # Phase A: Text LEFT, Living Exhibit RIGHT
            buf[PANE_Y:PANE_Y + PANE_H, LEFT_X:LEFT_X + PANE_W] = txt_np
            buf[PANE_Y:PANE_Y + PANE_H, RIGHT_X:RIGHT_X + PANE_W] = ex_np
        else:
            # Phase B (Ping-Pong): Living Exhibit LEFT, Text RIGHT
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

    print(f"[V5 MOTION] Rendering {n_frames} 24fps cinema frames ({total_dur:.1f}s) with Ken Burns + Diagonal Wipes + Comic Stingers...", flush=True)
    t_start = time.time()
    p_idx = 0
    for fi in range(n_frames):
        t = fi / fps
        if t < title_hold:
            # Gentle Ken Burns zoom on the opening Title Card!
            u_t = t / max(0.1, title_hold)
            scale_t = 1.0 + 0.04 * u_t
            nw, nh = int(W * scale_t), int(TOP_H * scale_t)
            t_im = title_img.resize((nw, nh), Image.Resampling.BILINEAR)
            x0, y0 = (nw - W) // 2, (nh - TOP_H) // 2
            frame_np = np.array(t_im.crop((x0, y0, x0 + W, y0 + TOP_H)), dtype=np.uint8)
        else:
            while p_idx + 1 < len(phases) and t >= phases[p_idx]["t1"]:
                p_idx += 1
            cur_ph = phases[p_idx]
            cur_np = _compose_phase_frame(cur_ph, t)

            # Diagonal 4-color comic-panel gutter wipe at the start of every phase!
            dt_phase = t - cur_ph["t0"]
            if 0.0 <= dt_phase < wipe_dur:
                prev_np = title_np if p_idx == 0 else _compose_phase_frame(phases[p_idx - 1], cur_ph["t0"])
                wp = dt_phase / wipe_dur
                wp_ease = wp * wp * (3.0 - 2.0 * wp)
                frame_np = composite_diagonal_four_color_wipe(prev_np, cur_np, wp_ease)
            else:
                frame_np = cur_np

        # Overlay active graphic-novel Impact Stinger (BAM! / POW! / WHAM! / $15M!) with spring pop + micro-shake!
        for st in stingers:
            dt = t - st["t0"]
            if 0.0 <= dt <= st["dur"]:
                if dt < 0.22:
                    # Elastic spring pop-in (overshoots 1.16 -> settles 1.00)
                    u = dt / 0.22
                    sc = 0.18 + 0.98 * math.sin(u * math.pi * 0.68)
                    ang = -20.0 * (1.0 - u) - 5.0
                    alpha = min(1.0, u * 2.5)
                    # Crisp 3-frame micro-shake on hit!
                    if dt < 0.14:
                        sx = int(round(math.sin(dt * 95.0) * 6.0))
                        sy = int(round(math.cos(dt * 110.0) * 4.0))
                        frame_np = np.roll(np.roll(frame_np, sx, axis=1), sy, axis=0)
                elif dt < 1.12:
                    # Subtle alive floating pulse
                    u = (dt - 0.22) / 0.90
                    sc = 1.00 + 0.045 * math.sin(u * math.pi)
                    ang = -5.0 + 2.5 * u
                    alpha = 1.0
                else:
                    # Fast crisp whip-out
                    u = (dt - 1.12) / (st["dur"] - 1.12)
                    sc = 1.00 + 0.26 * (u * u)
                    ang = -2.5 + 8.0 * u
                    alpha = max(0.0, 1.0 - u)

                rgba = st["rgba"]
                rw = max(16, int(round(rgba.width * sc)))
                rh = max(16, int(round(rgba.height * sc)))
                spr = rgba.resize((rw, rh), Image.Resampling.BILINEAR).rotate(ang, resample=Image.Resampling.BILINEAR, expand=True)
                if alpha < 0.99:
                    sp_arr = np.array(spr, dtype=np.uint8)
                    sp_arr[:, :, 3] = (sp_arr[:, :, 3].astype(np.float32) * alpha).astype(np.uint8)
                    spr = Image.fromarray(sp_arr, "RGBA")
                base_im = Image.fromarray(frame_np, "RGB")
                px = st["cx"] - spr.width // 2
                py = st["cy"] - spr.height // 2
                base_im.paste(spr, (px, py), spr)
                frame_np = np.array(base_im, dtype=np.uint8)
                break

        proc.stdin.write(frame_np.tobytes())

    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("V5 24fps top motion stage failed")
    print(f"[V5 MOTION] Rendered {n_frames} 24fps frames in {time.time() - t_start:.1f}s!", flush=True)


# ==============================================================================
# 5. FULL V5 MOTION EPISODE (OR FAST 2-MINUTE FILMMAKER PILOT WITH --max-seconds)
# ==============================================================================
def produce_v5_motion_episode(
    audio_src: Path,
    show: dict,
    out_mp4: Path,
    work_dir: Path,
    max_seconds: float | None = None,
    force_deck: bool = False,
):
    t_all = time.time()
    work_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    # 1. Normalize audio (trim cleanly ONLY if --max-seconds pilot flag is explicitly set!)
    norm_wav = work_dir / ("pilot_speech_norm.wav" if max_seconds else "uncut_speech_norm.wav")
    if not norm_wav.exists():
        print(f"[AUDIO] Normalizing source: {audio_src.name}...", flush=True)
        if max_seconds:
            tmp_trim = work_dir / "pilot_trim.wav"
            subprocess.check_call([
                FFMPEG, "-y", "-v", "error", "-t", f"{max_seconds:.2f}", "-i", str(audio_src),
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(tmp_trim),
            ])
            speech_arr = v3.read_wav_f32(tmp_trim)
            # Gentle 0.6s fade-out on pilot clip ending
            fn = min(int(0.6 * 44100), len(speech_arr))
            speech_arr[-fn:] *= np.linspace(1.0, 0.0, fn, dtype=np.float32)[:, None]
            v3.write_wav_f32(norm_wav, speech_arr, 44100)
            tmp_trim.unlink(missing_ok=True)
        else:
            speech_arr = v3.normalize_to_wav(audio_src, norm_wav, sr=44100)
    else:
        speech_arr = v3.read_wav_f32(norm_wav)

    speech_dur = len(speech_arr) / 44100.0
    theme_wav = THEME_S1_WAV if show.get("season", 1) == 1 else THEME_S2_WAV
    intro_lead = 6.0 if max_seconds else 8.0
    outro_tail = 4.0 if max_seconds else 10.0
    mixed_arr, time_offset = v3.build_uncut_broadcast_mix(speech_arr, theme_wav, sr=44100, intro_lead_sec=intro_lead, outro_tail_sec=outro_tail)
    total_dur = len(mixed_arr) / 44100.0
    master_wav = work_dir / "master_broadcast_mix.wav"
    v3.write_wav_f32(master_wav, mixed_arr, sr=44100)
    print(f"[AUDIO] Mastered: speech={speech_dur:.1f}s, total={total_dur:.1f}s (+{intro_lead:.0f}s intro, +{outro_tail:.0f}s outro)", flush=True)

    # 2. Exact Whisper word transcription (transcribe trimmed pilot WAV when testing, full audio when full)
    tx_src = norm_wav if max_seconds else audio_src
    tx = v3.transcribe_words_exact(tx_src, work_dir / "whisper_words_exact.json")

    # 3. Sentence-boundary-aware linear-autocorrelation + log-F0 + 13-MFCC diarization (ZERO mid-sentence speaker cuts!)
    turns, labeled_words = v4.diarize_sentences_clean(speech_arr, 44100, tx.get("segments") or [], tx.get("words") or [])

    # 4. OCD Broadcast Copy-Editor pass (100% punctuation, capitalization, grammar & spelling!)
    polished_words = v4.copy_edit_turns_ocd(turns, labeled_words, work_dir / "ocd_polished_words.json", force=force_deck)

    # 5. Unified Subtitle Blocks -> drives BOTH ASS subtitles AND 100% locked Rim-Lights!
    blocks = v4.build_unified_subtitle_blocks(polished_words, time_offset, total_dur)
    sub_ass = work_dir / "v5_ocd_subtitles.ass"
    v4.write_v4_per_host_ass(blocks, sub_ass)
    ass_esc = str(sub_ass).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")

    # 6. Curate & render 24fps V5 Graphic-Novel Motion Top Stage
    script_v5 = curate_motion_script_v5(show, tx, speech_dur, work_dir / "v5_motion_script.json", force=force_deck)
    title_png = work_dir / "title_top_v5.png"
    v3.render_v3_title_top_png(show, title_png)

    top_mp4 = work_dir / "top_motion_stage_v5.mp4"
    render_v5_motion_top_stage(show, script_v5, title_png, time_offset, total_dur, top_mp4, work_dir, fps=24)

    # 7. Render 100% subtitle-locked Lower Host Console (162px portraits + rim-lights + 24-bar sound meters)
    tpl_dir = work_dir / "v5_host_templates"
    tpl_dir.mkdir(parents=True, exist_ok=True)
    templates = v3.render_v3_host_bar_templates(tpl_dir)
    bar_mp4 = work_dir / "lower_console_bar_v5.mp4"
    v4.render_v4_subtitle_locked_lower_bar(mixed_arr, 44100, blocks, time_offset, speech_dur, templates, bar_mp4, fps=12)

    # 8. Final 1080p Apple Silicon VideoToolbox composite
    print(f"[RENDER] Compositing final 1080p V5 Motion broadcast -> {out_mp4}...", flush=True)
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
        "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "2400k", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-movflags", "+faststart", "-shortest",
        str(out_mp4),
    ])
    mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"[DONE V5] {out_mp4.name}: {total_dur:.1f}s ({total_dur/60:.2f}m) | {mb:.1f} MB | elapsed {time.time() - t_all:.1f}s", flush=True)


def main():
    ap = argparse.ArgumentParser(description="Panel Profits Broadcast Motion Engine V5 — Graphic Novel in Motion")
    ap.add_argument("--audio", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--max-seconds", type=float, default=None, help="Optional duration cap for fast filmmaker pilot reel")
    ap.add_argument("--code", default="S1 · PROLOGUE PT 1")
    ap.add_argument("--badge", default="SEASON 1 · PROLOGUE (PART 1 OF 3)")
    ap.add_argument("--kicker", default="BOOK ONE · PROLOGUE: THE VALHALLA OF AMERICAN MYTHOLOGY")
    ap.add_argument("--title", default="Why Superman Sold for $15 Million")
    ap.add_argument("--subtitle", default="Jazz, Comic Books & America's Modern Pantheon — Living Motion Documentary Edition")
    ap.add_argument("--top-right", default="PROLOGUE · PART 1 OF 3")
    ap.add_argument("--book-credit", default="Panel Profits: The Architecture of Sequential Art Equities")
    ap.add_argument("--season", type=int, default=1)
    ap.add_argument("--force-deck", action="store_true")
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
    produce_v5_motion_episode(
        Path(args.audio), show, Path(args.out), Path(args.work),
        max_seconds=args.max_seconds, force_deck=args.force_deck,
    )


if __name__ == "__main__":
    main()
