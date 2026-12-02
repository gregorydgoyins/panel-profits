#!/usr/bin/env python3
"""
PANEL PROFITS & THE FOUR-COLOR VAULT — BROADCAST VISUAL ENGINE V2
Fast (~2-3 min/episode GPU) 1080p production visual layer:
  1. Intelligent PowerPoint-Style Presentation Cards (ZERO random filler photos):
       - Headless Chrome renders bespoke SVG data charts, mathematical formula breakdowns,
         historical timelines, Wall Street terminal stat panels, or strictly verified
         comic covers / named archival photographs.
       - Vertical behind-the-text illumination light steps cleanly down BP 1 -> BP 2 -> BP 3 -> BP 4
         in exact sync with the condensed Whisper timestamps.
  2. Pixel-Locked Fixed-Position Subtitles (ASS / libass):
       - Identical font metrics on every word (zero bold-width shift, zero movement/jitter).
       - Warm gold color light illuminates each word strictly in place as it is spoken.
       - Hard spelling auto-corrector enforces "Goyins", "Whitfield", "Rostovo" everywhere.
  3. Speaker-Split Real Live Audio Waveforms (FFmpeg showwaves, NO block VU meters):
       - Global 13-MFCC vocal-tract diarization routes Marcus Vance's live gold waveform
         directly underneath Marcus (left bay) and Dr. Elena Rostovo's directly underneath
         Elena (right bay).
"""
import base64
import concurrent.futures
import html as html_mod
import json
import math
import os
import re
import shutil
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

FFMPEG = "/Users/macuser/.local/bin/ffmpeg"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
APP_ROOT = Path("/Users/macuser/Documents/anti gravity panel profits/panel-profits")
CANON = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY")
BRAND_DIR = APP_ROOT / "public" / "brand"
COVERS_DIR = APP_ROOT / "public" / "covers"
MEDIA_CACHE = APP_ROOT / "scripts" / "media_cache"
MEDIA_CACHE.mkdir(parents=True, exist_ok=True)

BOOK1_COVER = APP_ROOT / "public" / "audio" / "podcasts" / "art" / "master_podcast_hero.png"
BOOK2_COVER = CANON / "CBSE_OFFICIAL_MARKETING_ASSETS" / "panel-profits-book-two-cover-centered.jpg"

W, H = 1920, 1080
TOP_H = 836          # 1920x836 presentation deck stage
BAR_H = H - TOP_H    # 1920x244 host console + speaker-split live waveforms + fixed-position subtitles

NAVY_DARK = (9, 17, 33)
GOLD = (216, 180, 90)
GOLD_BRIGHT = (242, 204, 108)
WHITE = (244, 247, 252)
MUTED = (176, 190, 210)

ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
OPENAI_KEY = ENV["OPENAI_API_KEY"]

# Hard spelling normalization for ALL captions, subtitles, and cards
SPELLING_FIXES = [
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)'s\b", re.I), "Goyins'"),
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)s'\b", re.I), "Goyins'"),
    (re.compile(r"\b(Goyens|Goins|Goines|Goyans|Goynes|Goyin|Goyan)\b", re.I), "Goyins"),
    (re.compile(r"\bGregory\s+D\.?\s+Goyins\b", re.I), "Gregory D. Goyins"),
    (re.compile(r"\bGregory\s+de\s+Goyins\b", re.I), "Gregory D. Goyins"),
    (re.compile(r"\bWhitefield\b"), "Whitfield"),
    (re.compile(r"\bRostova\b"), "Rostovo"),
]


def fix_canon_spelling(text: str) -> str:
    if not text:
        return text
    out = text
    for pat, repl in SPELLING_FIXES:
        out = pat.sub(repl, out)
    return out


# ==============================================================================
# 1. WORD-LEVEL TRANSCRIPTION OF CONDENSED AUDIO (EXACT SYNC)
# ==============================================================================
def _whisper_words_chunk(mp3_path: Path) -> dict:
    boundary = f"----WB{uuid.uuid4().hex}"
    fields = [
        ("model", "whisper-1"),
        ("response_format", "verbose_json"),
        ("language", "en"),
        ("prompt", "Panel Profits, The Comic Book Stock Exchange, Gregory D. Goyins, Marcus Vance, Dr. Elena Rostovo, Whitfield University, Medallion Renaissance, Barnes-Dewey Aesthetic Index, BDAI, CE70, PPiX 100, Action Comics, Amazing Fantasy, CGC, CBCS."),
        ("timestamp_granularities[]", "segment"),
        ("timestamp_granularities[]", "word"),
    ]
    parts = [
        f'--{boundary}\r\nContent-Disposition: form-data; name="{n}"\r\n\r\n{v}\r\n'.encode("utf8")
        for n, v in fields
    ]
    parts.append(
        f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{mp3_path.name}"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode("utf8")
        + mp3_path.read_bytes()
        + b"\r\n"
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
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=240) as resp:
                return json.loads(resp.read().decode("utf8"))
        except Exception:
            if attempt == 4:
                raise
            time.sleep(3 * (attempt + 1))


def transcribe_words_exact(audio_path: Path, cache_path: Path) -> dict:
    if cache_path.exists():
        return json.loads(cache_path.read_text(encoding="utf8"))

    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(audio_path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", r.stderr)
    dur = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0.0

    work = Path(tempfile.mkdtemp(prefix="pp_wordtx_"))
    try:
        chunks = []
        off = 0.0
        idx = 0
        while off < dur - 0.3:
            idx += 1
            span = min(900.0, dur - off)
            c_mp3 = work / f"w{idx}.mp3"
            subprocess.check_call([
                FFMPEG, "-y", "-v", "error", "-ss", f"{off:.2f}", "-t", f"{span:.2f}",
                "-i", str(audio_path), "-vn", "-ac", "1", "-ar", "16000", "-b:a", "32k", str(c_mp3),
            ])
            chunks.append((off, c_mp3))
            off += 900.0

        with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, len(chunks))) as ex:
            results = list(ex.map(lambda c: (c[0], _whisper_words_chunk(c[1])), chunks))

        segs, words = [], []
        for offset, res in sorted(results, key=lambda x: x[0]):
            for s in res.get("segments", []):
                txt = fix_canon_spelling(s["text"].strip())
                if txt:
                    segs.append({
                        "start": round(offset + float(s["start"]), 3),
                        "end": round(offset + float(s["end"]), 3),
                        "text": txt,
                    })
            for w in res.get("words", []):
                wt = fix_canon_spelling(str(w["word"]).strip())
                if wt:
                    words.append({
                        "start": round(offset + float(w["start"]), 3),
                        "end": round(offset + float(w["end"]), 3),
                        "word": wt,
                    })

        out = {"duration_sec": round(dur, 3), "segments": segs, "words": words}
        cache_path.parent.mkdir(parents=True, exist_ok=True)
        cache_path.write_text(json.dumps(out, indent=1), encoding="utf8")
        return out
    finally:
        shutil.rmtree(work, ignore_errors=True)


# ==============================================================================
# 2. INTELLIGENT VISUAL DECK CURATOR (GPT-4o — ZERO RANDOM STOCK PHOTOS)
# ==============================================================================
def fetch_verified_wiki_image(article_titles: list[str]) -> tuple[Path | None, str]:
    """Fetch a clean portrait/artifact photograph ONLY for an explicitly named Wikipedia subject."""
    for title in article_titles[:3]:
        clean = str(title).strip()
        if not clean:
            continue
        slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", clean)[:60]
        cached = MEDIA_CACHE / f"v2_wp_{slug}.jpg"
        if cached.exists() and cached.stat().st_size > 8000:
            return cached, clean
        try:
            url = (
                "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json"
                f"&piprop=original|thumbnail&pithumbsize=1200&redirects=1&titles={urllib.parse.quote(clean)}"
            )
            req = urllib.request.Request(url, headers={"User-Agent": "PanelProfitsBroadcast/2.0 (research@comicbookstockexchange.com)"})
            with urllib.request.urlopen(req, timeout=15) as r:
                data = json.loads(r.read().decode("utf8"))
            pages = (data.get("query") or {}).get("pages") or {}
            for pg in pages.values():
                src = (pg.get("thumbnail") or {}).get("source") or (pg.get("original") or {}).get("source")
                if not src or src.lower().endswith((".svg", ".tif", ".tiff", ".webp", ".gif")):
                    continue
                ireq = urllib.request.Request(src, headers={"User-Agent": "PanelProfitsBroadcast/2.0"})
                with urllib.request.urlopen(ireq, timeout=20) as ir:
                    raw = ir.read()
                if len(raw) < 10000:
                    continue
                tmp = cached.with_suffix(".tmp")
                tmp.write_bytes(raw)
                im = Image.open(tmp).convert("RGB")
                if min(im.size) < 280:
                    tmp.unlink(missing_ok=True)
                    continue
                im.save(cached, "JPEG", quality=92)
                tmp.unlink(missing_ok=True)
                return cached, pg.get("title", clean)
        except Exception:
            continue
    return None, ""


def list_available_covers() -> list[str]:
    if not COVERS_DIR.exists():
        return []
    return sorted(p.name for p in COVERS_DIR.iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png"))[:80]


def curate_intelligent_deck(show: dict, act_label: str, tx: dict, cache_path: Path, force: bool = False) -> list[dict]:
    """Use GPT-4o to build an intelligent PowerPoint-style presentation deck strictly grounded
    in the exact condensed audio timestamps — ZERO random filler images."""
    if cache_path.exists() and not force:
        return json.loads(cache_path.read_text(encoding="utf8"))

    dur = float(tx["duration_sec"])
    segs = tx.get("segments") or []
    # Build compact timestamped transcript log
    tx_lines = []
    for s in segs:
        tx_lines.append(f"[{s['start']:.1f}s] {s['text']}")
    tx_blob = "\n".join(tx_lines)
    if len(tx_blob) > 38000:
        tx_blob = tx_blob[:38000]

    avail_covers = list_available_covers()
    n_slides = max(8, min(14, int(round(dur / 120.0))))

    prompt = f"""You are the Executive Presentation Director for "The Four-Color Vault", a Wall Street & Art-History broadcast hosted by Marcus Vance and Dr. Elena Rostovo based on Gregory D. Goyins' books.

EPISODE: {show['code']} — {show['title']} ({act_label})
ACT DURATION: {dur:.1f} seconds.
DESIGN EXACTLY {n_slides} INTELLIGENT PRESENTATION SLIDES covering from 12.0s to {dur:.1f}s with zero gaps.

STRICT RULES (NO EXCEPTIONS):
1. ZERO RANDOM STOCK PHOTOS. Every slide's right-hand visual exhibit MUST be a purposeful visual tool directly illustrating what the hosts say at that exact timestamp:
   - "data_chart": Use whenever numbers, percentages, dollar figures, multiples, attrition, or comparisons are spoken! Provide `chart_title`, `chart_unit`, and 3-5 `bars` (`[{{"label": "...", "value": 100, "display": "$15M", "highlight": true}}]`).
   - "formula_exhibit": Use whenever an equation, ratio, survival prior, census deflation, or quantitative rule is explained! Provide `formula_main` (clean Unicode math, e.g. `S(t) = r_era × P₀` or `C_distinct = C_obs / (1 + Θ_resub)`), `formula_label`, and 3-4 `vars` (`[{{"sym": "P₀", "desc": "Original 1938 print run (~200,000 copies)"}}]`).
   - "timeline_diagram": Use whenever a historical progression across years/eras is discussed! Provide 4-5 `nodes` (`[{{"year": "1938", "title": "Action Comics #1", "detail": "$0.10 newsstand debut in Cleveland/NYC"}}]`).
   - "key_stat_panel": Use for dramatic headline metrics or institutional frameworks! Provide `hero_value` (e.g. "$15,000,000" or "0.01%"), `hero_label`, and 3 `rows` (`[{{"k": "Nominal Multiple", "v": "150,000,000×"}}]` ).
   - "archival_photo": Use ONLY when a specific, famous, verifiable historical person, building, artwork, or event is explicitly named in that segment (e.g., "Action Comics", "Fredric Wertham", "Estes Kefauver", "Jack Kirby", "Jerry Siegel", "Andy Warhol", "Roy Lichtenstein", "New York Stock Exchange"). Provide exact English Wikipedia article titles in `wiki_articles` AND ALWAYS also provide fallback `hero_value`/`hero_label`/`rows` in case the photo fails quality check.
   - "comic_cover": Use ONLY if one of these exact verified cover files is explicitly discussed: {", ".join(avail_covers[:35])}.

2. POWERPOINT VERTICAL BULLET PROGRESSION:
   - Every slide MUST have EXACTLY 4 concise, crisp bullet points (`bullets`), ordered chronologically as the hosts cover them during that slide's window `[start_sec .. end_sec]`.
   - Each bullet MUST have:
       * `tag`: Short 1-2 word structural label (e.g. "CONTEXT", "EVIDENCE", "MECHANIC", "TAKEAWAY" or "THESIS", "DATA", "RISK", "VERDICT")
       * `text`: Sharp 1-line analytical point (max 92 chars)
       * `t_sec`: Exact float timestamp (from the transcript below!) when the hosts begin speaking THAT bullet! Must satisfy `start_sec <= b0.t_sec < b1.t_sec < b2.t_sec < b3.t_sec < end_sec`.

3. CANON SPELLING:
   - Author name is ALWAYS spelled "Gregory D. Goyins" or "Mr. Goyins" or "Goyins" (NEVER Goyens/Goins/Goines/Goyan).
   - Panel Profits = the application; The Comic Book Stock Exchange = the trading platform inside it.
   - Zero mythology (no gods/titans as firm names).

Return ONLY valid JSON: {{"slides": [ ... ]}}
Each slide object schema:
{{
  "start_sec": 12.0,
  "end_sec": 135.0,
  "kicker": "SECTION KICKER (ALL CAPS)",
  "headline": "Sharp Presentation Slide Headline (max 56 chars)",
  "bullets": [
    {{"tag": "HOOK", "text": "...", "t_sec": 12.0}},
    {{"tag": "MATH", "text": "...", "t_sec": 42.5}},
    {{"tag": "MECHANIC", "text": "...", "t_sec": 78.0}},
    {{"tag": "VERDICT", "text": "...", "t_sec": 106.0}}
  ],
  "visual_type": "data_chart | formula_exhibit | timeline_diagram | key_stat_panel | archival_photo | comic_cover",
  "visual_caption": "One crisp book-grade explanatory sentence describing what this exhibit proves.",
  "chart_title": "",
  "bars": [],
  "formula_label": "",
  "formula_main": "",
  "vars": [],
  "nodes": [],
  "hero_value": "",
  "hero_label": "",
  "rows": [],
  "wiki_articles": [],
  "cover_file": ""
}}

CONDENSED TRANSCRIPT ({act_label}):
{tx_blob}
"""

    body = json.dumps({
        "model": "gpt-4o",
        "temperature": 0.25,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You design Wall Street & museum-grade presentation decks in strict JSON."},
            {"role": "user", "content": prompt},
        ],
    }).encode("utf8")
    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=body,
        method="POST",
        headers={"Authorization": f"Bearer {OPENAI_KEY}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        raw = json.loads(resp.read().decode("utf8"))
    slides = json.loads(raw["choices"][0]["message"]["content"]).get("slides") or []

    # Sanitize timestamps, spelling, and resolve verified archival/cover visuals
    cleaned = []
    for i, sl in enumerate(slides):
        sl["kicker"] = fix_canon_spelling(str(sl.get("kicker", "FORENSIC BRIEF")).strip().upper())[:52]
        sl["headline"] = fix_canon_spelling(str(sl.get("headline", "")).strip())[:68]
        sl["visual_caption"] = fix_canon_spelling(str(sl.get("visual_caption", "")).strip())[:190]

        s0 = 12.0 if i == 0 else float(cleaned[-1]["end_sec"])
        s1 = dur if i == len(slides) - 1 else max(s0 + 30.0, min(dur - 20.0, float(sl.get("end_sec", s0 + dur / len(slides)))))
        sl["start_sec"] = round(s0, 2)
        sl["end_sec"] = round(s1, 2)

        # Normalize 4 bullets with strictly monotonic timestamps inside [s0, s1)
        raw_buls = sl.get("bullets") or []
        buls = []
        span = max(8.0, s1 - s0)
        for bi in range(min(4, max(1, len(raw_buls)))):
            b = raw_buls[bi]
            bt = float(b.get("t_sec", s0 + (span * bi / 4.0)))
            if bi == 0:
                bt = s0
            else:
                bt = max(buls[-1]["t_sec"] + 3.0, min(s1 - (4 - bi) * 2.5, bt))
            buls.append({
                "tag": fix_canon_spelling(str(b.get("tag", f"POINT {bi+1}")).strip().upper())[:14],
                "text": fix_canon_spelling(str(b.get("text", "")).strip())[:110],
                "t_sec": round(bt, 2),
            })
        sl["bullets"] = buls

        vtype = str(sl.get("visual_type", "key_stat_panel")).strip()
        if vtype == "archival_photo":
            img_p, wtitle = fetch_verified_wiki_image(sl.get("wiki_articles") or [])
            if img_p:
                sl["resolved_image"] = str(img_p)
                sl["wiki_title"] = wtitle
            else:
                sl["visual_type"] = "key_stat_panel"
        elif vtype == "comic_cover":
            cf = str(sl.get("cover_file", "")).strip()
            if cf and (COVERS_DIR / cf).exists():
                sl["resolved_image"] = str(COVERS_DIR / cf)
            else:
                sl["visual_type"] = "key_stat_panel"

        # Enforce spelling inside chart/stat/formula/timeline text too
        for k in ("chart_title", "formula_label", "formula_main", "hero_value", "hero_label"):
            if sl.get(k):
                sl[k] = fix_canon_spelling(str(sl[k]))

        cleaned.append(sl)

    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(json.dumps(cleaned, indent=2), encoding="utf8")
    vcounts = {}
    for c in cleaned:
        vcounts[c["visual_type"]] = vcounts.get(c["visual_type"], 0) + 1
    print(f"[DECK {act_label}] Curated {len(cleaned)} intelligent slides: {vcounts}", flush=True)
    return cleaned


# ==============================================================================
# 3. HEADLESS CHROME POWERPOINT SLIDE RENDERER (4 VERTICAL ILLUMINATION STATES)
# ==============================================================================
def _img_data_uri(path: Path) -> str:
    ext = "png" if path.suffix.lower() == ".png" else "jpeg"
    return f"data:image/{ext};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def _build_visual_html(sl: dict) -> str:
    vt = sl.get("visual_type", "key_stat_panel")
    cap = html_mod.escape(sl.get("visual_caption", ""))

    if vt == "data_chart" and sl.get("bars"):
        bars = sl["bars"][:5]
        vals = [max(0.001, float(b.get("value", 1))) for b in bars]
        # Use log scaling if dynamic range > 40x so bars stay visually legible
        use_log = (max(vals) / max(1e-6, min(vals))) > 40.0
        scaled = [math.log10(v + 1.0) if use_log else v for v in vals]
        mx = max(scaled) or 1.0
        rows_html = []
        for b, sc in zip(bars, scaled):
            pct = max(8.0, min(100.0, (sc / mx) * 100.0))
            hi = "bar-fill hi" if b.get("highlight") else "bar-fill"
            rows_html.append(f"""
            <div class="bar-row">
              <div class="bar-meta">
                <span class="bar-lbl">{html_mod.escape(str(b.get('label','')))}</span>
                <span class="bar-val">{html_mod.escape(str(b.get('display', b.get('value',''))))}</span>
              </div>
              <div class="bar-track"><div class="{hi}" style="width:{pct:.1f}%"></div></div>
            </div>""")
        scale_note = '<div class="scale-note">LOGARITHMIC SCALE · VERIFIED BENCHMARK DATA</div>' if use_log else '<div class="scale-note">QUANTITATIVE COMPARISON · PANEL PROFITS DESK</div>'
        inner = f"""
          <div class="ex-title">{html_mod.escape(sl.get('chart_title') or sl.get('headline',''))}</div>
          <div class="bars-wrap">{''.join(rows_html)}</div>
          {scale_note}"""

    elif vt == "formula_exhibit" and sl.get("formula_main"):
        vrows = []
        for v in (sl.get("vars") or [])[:4]:
            vrows.append(f"""
            <div class="var-row">
              <span class="var-sym">{html_mod.escape(str(v.get('sym','')))}</span>
              <span class="var-desc">{html_mod.escape(str(v.get('desc','')))}</span>
            </div>""")
        inner = f"""
          <div class="ex-title">{html_mod.escape(sl.get('formula_label') or 'QUANTITATIVE SPECIFICATION')}</div>
          <div class="formula-box">{html_mod.escape(sl.get('formula_main',''))}</div>
          <div class="vars-wrap">{''.join(vrows)}</div>"""

    elif vt == "timeline_diagram" and sl.get("nodes"):
        nhtml = []
        for nd in (sl.get("nodes") or [])[:5]:
            nhtml.append(f"""
            <div class="tl-item">
              <div class="tl-dot"></div>
              <div class="tl-year">{html_mod.escape(str(nd.get('year','')))}</div>
              <div class="tl-body">
                <div class="tl-title">{html_mod.escape(str(nd.get('title','')))}</div>
                <div class="tl-det">{html_mod.escape(str(nd.get('detail','')))}</div>
              </div>
            </div>""")
        inner = f"""
          <div class="ex-title">HISTORICAL &amp; STRUCTURAL TIMELINE</div>
          <div class="tl-wrap">{''.join(nhtml)}</div>"""

    elif vt in ("archival_photo", "comic_cover") and sl.get("resolved_image") and Path(sl["resolved_image"]).exists():
        uri = _img_data_uri(Path(sl["resolved_image"]))
        badge = html_mod.escape(sl.get("wiki_title") or ("VERIFIED ARCHIVAL COVER" if vt == "comic_cover" else "ARCHIVAL EXHIBIT"))
        fit = "contain" if vt == "comic_cover" else "cover"
        inner = f"""
          <div class="ex-title">{badge}</div>
          <div class="photo-frame"><img src="{uri}" style="object-fit:{fit}" /></div>"""

    else:
        hv = html_mod.escape(str(sl.get("hero_value") or sl.get("kicker") or "PANEL PROFITS"))
        hl = html_mod.escape(str(sl.get("hero_label") or sl.get("headline") or ""))
        rhtml = []
        for rw in (sl.get("rows") or [])[:4]:
            rhtml.append(f"""
            <div class="stat-row">
              <span class="stat-k">{html_mod.escape(str(rw.get('k','')))}</span>
              <span class="stat-v">{html_mod.escape(str(rw.get('v','')))}</span>
            </div>""")
        inner = f"""
          <div class="ex-title">TERMINAL METRIC BRIEF</div>
          <div class="hero-box">
            <div class="hero-val">{hv}</div>
            <div class="hero-lbl">{hl}</div>
          </div>
          <div class="stats-wrap">{''.join(rhtml)}</div>"""

    return f"""
      <div class="exhibit-card">
        <div class="exhibit-main">{inner}</div>
        <div class="exhibit-cap">{cap}</div>
      </div>"""


def render_slide_states_chrome(show: dict, act_badge: str, sl: dict, out_dir: Path, slide_idx: int) -> list[Path]:
    """Render all 4 vertical-illumination bullet states for one slide in headless Chrome (~0.4s per slide)."""
    buls = sl.get("bullets") or []
    vis_html = _build_visual_html(sl)
    out_paths = []

    for active_bi in range(len(buls)):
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

        html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {W}px; height: {TOP_H}px; overflow: hidden;
  background: linear-gradient(135deg, #0b1529 0%, #10203d 55%, #091326 100%);
  color: #f4f7fc; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}}
.hdr {{
  height: 62px; background: #070e1d; border-bottom: 3px solid #d8b45a;
  display: flex; align-items: center; justify-content: space-between; padding: 0 46px;
}}
.hdr-l {{ font-size: 20px; font-weight: 700; letter-spacing: 0.12em; color: #d8b45a; }}
.hdr-c {{
  font-size: 16px; font-weight: 700; letter-spacing: 0.12em; color: #f2cc6c;
  background: rgba(216,180,90,0.14); border: 1.5px solid #d8b45a; border-radius: 6px; padding: 6px 18px;
}}
.hdr-r {{ font-size: 18px; color: #9db0cc; letter-spacing: 0.06em; }}
.stage {{
  display: flex; gap: 38px; padding: 30px 48px 24px 48px; height: {TOP_H - 62}px;
}}
.left-col {{
  width: 970px; display: flex; flex-direction: column; justify-content: space-between;
}}
.kicker-row {{ display: flex; align-items: center; gap: 14px; margin-bottom: 10px; }}
.kicker-bar {{ width: 8px; height: 24px; background: #d8b45a; border-radius: 2px; }}
.kicker {{ font-size: 18px; font-weight: 700; letter-spacing: 0.16em; color: #d8b45a; }}
.headline {{ font-size: 40px; font-weight: 600; color: #ffffff; line-height: 1.15; margin-bottom: 18px; }}
.bp-list {{ display: flex; flex-direction: column; gap: 14px; flex: 1; justify-content: center; }}
.bp-row {{
  position: relative; display: flex; align-items: center; gap: 18px;
  padding: 16px 22px 16px 20px; border-radius: 10px;
  background: rgba(15, 29, 54, 0.48); border: 1px solid rgba(110, 134, 170, 0.18);
  transition: none;
}}
.bp-row.done {{
  background: rgba(15, 29, 54, 0.65); border-color: rgba(216, 180, 90, 0.22);
}}
.bp-row.active {{
  background: linear-gradient(90deg, rgba(216,180,90,0.28) 0%, rgba(216,180,90,0.12) 65%, rgba(216,180,90,0.03) 100%);
  border: 1.5px solid rgba(242, 204, 108, 0.85);
  box-shadow: 0 0 28px rgba(216, 180, 90, 0.24), inset 0 0 22px rgba(242, 204, 108, 0.10);
}}
.bp-bar {{
  width: 6px; align-self: stretch; border-radius: 3px; background: rgba(120, 140, 172, 0.28);
}}
.bp-row.done .bp-bar {{ background: rgba(216, 180, 90, 0.50); }}
.bp-row.active .bp-bar {{
  background: #f2cc6c; box-shadow: 0 0 16px rgba(242, 204, 108, 0.95);
}}
.bp-num {{
  font-size: 22px; font-weight: 700; color: #566b8d; min-width: 34px; font-variant-numeric: tabular-nums;
}}
.bp-row.done .bp-num {{ color: #a68c48; }}
.bp-row.active .bp-num {{ color: #f2cc6c; }}
.bp-tag {{
  font-size: 13px; font-weight: 700; letter-spacing: 0.16em; color: #6f85a8; margin-bottom: 4px;
}}
.bp-row.done .bp-tag {{ color: #b59a55; }}
.bp-row.active .bp-tag {{ color: #f2cc6c; }}
.bp-txt {{ font-size: 24px; font-weight: 400; color: #7e94b5; line-height: 1.28; }}
.bp-row.done .bp-txt {{ color: #aebed6; }}
.bp-row.active .bp-txt {{ color: #ffffff; font-weight: 500; }}
.foot-credit {{
  font-size: 16px; color: #8da2c2; padding-top: 10px;
  border-top: 1px solid rgba(216,180,90,0.22);
}}
.foot-credit b {{ color: #d8b45a; }}

.right-col {{ width: 816px; display: flex; }}
.exhibit-card {{
  width: 100%; height: 100%; border-radius: 14px;
  background: linear-gradient(180deg, #10203d 0%, #091326 100%);
  border: 2px solid rgba(216, 180, 90, 0.65); padding: 26px 30px 22px 30px;
  display: flex; flex-direction: column; justify-content: space-between;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);
}}
.exhibit-main {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; }}
.ex-title {{
  font-size: 18px; font-weight: 700; letter-spacing: 0.14em; color: #d8b45a;
  text-transform: uppercase; border-bottom: 1px solid rgba(216,180,90,0.32); padding-bottom: 12px;
}}
.exhibit-cap {{
  margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(140,165,200,0.24);
  font-size: 19px; color: #d5e0f0; line-height: 1.38;
}}
.bars-wrap {{ display: flex; flex-direction: column; gap: 22px; margin: auto 0; }}
.bar-meta {{ display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 21px; }}
.bar-lbl {{ color: #dce6f5; font-weight: 500; }}
.bar-val {{ color: #f2cc6c; font-weight: 700; font-variant-numeric: tabular-nums; }}
.bar-track {{ height: 22px; background: rgba(255,255,255,0.08); border-radius: 6px; overflow: hidden; }}
.bar-fill {{ height: 100%; background: linear-gradient(90deg, #3c659c, #6496d6); border-radius: 6px; }}
.bar-fill.hi {{ background: linear-gradient(90deg, #b88d32, #f2cc6c); box-shadow: 0 0 18px rgba(242,204,108,0.55); }}
.scale-note {{ font-size: 13px; letter-spacing: 0.14em; color: #8da2c2; margin-top: 8px; }}

.formula-box {{
  margin: 26px 0; padding: 30px 24px; text-align: center; border-radius: 10px;
  background: rgba(6, 13, 27, 0.82); border: 1.5px solid rgba(242, 204, 108, 0.55);
  font-family: "Georgia", "Times New Roman", serif; font-size: 40px; color: #ffffff; letter-spacing: 0.02em;
}}
.vars-wrap {{ display: flex; flex-direction: column; gap: 14px; margin-bottom: auto; }}
.var-row {{ display: flex; gap: 16px; align-items: baseline; background: rgba(255,255,255,0.04); padding: 11px 16px; border-radius: 8px; }}
.var-sym {{ font-family: "Georgia", serif; font-size: 24px; font-weight: 700; color: #f2cc6c; min-width: 96px; }}
.var-desc {{ font-size: 20px; color: #dce6f5; line-height: 1.3; }}

.tl-wrap {{ display: flex; flex-direction: column; gap: 18px; margin: auto 0; border-left: 3px solid rgba(216,180,90,0.45); padding-left: 24px; margin-left: 12px; }}
.tl-item {{ position: relative; display: flex; gap: 18px; align-items: baseline; }}
.tl-dot {{ position: absolute; left: -33px; top: 8px; width: 14px; height: 14px; border-radius: 50%; background: #f2cc6c; box-shadow: 0 0 10px rgba(242,204,108,0.8); }}
.tl-year {{ font-size: 23px; font-weight: 700; color: #f2cc6c; min-width: 78px; }}
.tl-title {{ font-size: 22px; font-weight: 600; color: #ffffff; }}
.tl-det {{ font-size: 18px; color: #b4c6e0; margin-top: 2px; }}

.photo-frame {{
  flex: 1; margin: 16px 0 4px 0; border-radius: 10px; overflow: hidden;
  background: #060c18; border: 1px solid rgba(216,180,90,0.35); display: flex; align-items: center; justify-content: center;
}}
.photo-frame img {{ width: 100%; height: 100%; max-height: 495px; }}

.hero-box {{
  margin: 22px 0; padding: 32px 24px; text-align: center; border-radius: 12px;
  background: radial-gradient(circle at center, rgba(216,180,90,0.22) 0%, rgba(7,15,31,0.85) 80%);
  border: 1.5px solid rgba(242,204,108,0.60);
}}
.hero-val {{ font-size: 62px; font-weight: 700; color: #f2cc6c; letter-spacing: -0.01em; }}
.hero-lbl {{ font-size: 22px; color: #ffffff; margin-top: 8px; font-weight: 500; }}
.stats-wrap {{ display: flex; flex-direction: column; gap: 12px; margin-bottom: auto; }}
.stat-row {{
  display: flex; justify-content: space-between; align-items: center;
  padding: 13px 18px; border-radius: 8px; background: rgba(255,255,255,0.05);
  border-left: 4px solid #d8b45a;
}}
.stat-k {{ font-size: 19px; color: #b6c8e2; }}
.stat-v {{ font-size: 22px; font-weight: 700; color: #ffffff; }}
</style></head><body>
  <div class="hdr">
    <div class="hdr-l">THE FOUR-COLOR VAULT  ·  PANEL PROFITS</div>
    <div class="hdr-c">{html_mod.escape(act_badge)}</div>
    <div class="hdr-r">{html_mod.escape(show['top_right'])}</div>
  </div>
  <div class="stage">
    <div class="left-col">
      <div>
        <div class="kicker-row"><div class="kicker-bar"></div><div class="kicker">{html_mod.escape(sl['kicker'])}</div></div>
        <div class="headline">{html_mod.escape(sl['headline'])}</div>
      </div>
      <div class="bp-list">{''.join(b_rows)}</div>
      <div class="foot-credit"><b>{html_mod.escape(show['book_credit'])}</b>  ·  By Gregory D. Goyins</div>
    </div>
    <div class="right-col">{vis_html}</div>
  </div>
</body></html>"""

        hf = out_dir / f"slide_{slide_idx:02d}_bp{active_bi}.html"
        pf = out_dir / f"slide_{slide_idx:02d}_bp{active_bi}.png"
        hf.write_text(html_doc, encoding="utf8")
        subprocess.check_call([
            CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
            f"--window-size={W},{TOP_H}", f"--screenshot={pf}", f"file://{hf}",
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        hf.unlink(missing_ok=True)
        out_paths.append(pf)

    return out_paths


# ==============================================================================
# 4. PIXEL-LOCKED FIXED-POSITION SUBTITLES (ASS / libass — COLOR LIGHT ONLY)
# ==============================================================================
def _ass_ts(sec: float) -> str:
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60.0
    return f"{h}:{m:02d}:{s:05.2f}"


def _ass_esc(txt: str) -> str:
    return txt.replace("\\", "\\\\").replace("{", "\\{").replace("}", "\\}")


def build_fixed_position_ass(words: list[dict], time_offset: float, out_ass: Path, max_dur: float):
    """Build pixel-locked fixed-position subtitles:
    - Words NEVER move (exact same Helvetica Neue Medium font on every word, Bold=0, zero width shift).
    - A warm luminous gold light illuminates each spoken word strictly in place."""
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: FixedSub,Helvetica Neue,33,&H00E8EEF5,&H0052D4F2,&H0008101E,&H80000000,0,0,0,0,100,100,0,0,1,2.2,1.2,2,70,70,18,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    # Group words into clean stationary lines (<= 66 chars or <= 10 words, break on pause > 0.7s)
    lines = []
    cur = []
    cur_len = 0
    for w in words:
        wt = fix_canon_spelling(str(w.get("word", "")).strip())
        if not wt:
            continue
        t0 = float(w["start"]) + time_offset
        t1 = max(t0 + 0.08, float(w["end"]) + time_offset)
        if t0 >= max_dur:
            break
        gap = (t0 - cur[-1]["t1"]) if cur else 0.0
        if cur and (cur_len + len(wt) + 1 > 68 or len(cur) >= 11 or gap > 0.75):
            lines.append(cur)
            cur, cur_len = [], 0
        cur.append({"w": wt, "t0": t0, "t1": min(max_dur, t1)})
        cur_len += len(wt) + 1
    if cur:
        lines.append(cur)

    events = []
    # ASS BGR color codes:
    #   Upcoming / unlit word: crisp cool silver-white  &H00D4DCE8&
    #   Illuminated active word: glowing warm gold      &H0058D6F6&
    #   Already-spoken word: clean pure white           &H00FFFFFF&
    COL_UNLIT = r"{\c&H00C8D4E4&\3c&H0008101E&}"
    COL_LIGHT = r"{\c&H0058D6F6&\3c&H0022486E&}"
    COL_DONE = r"{\c&H00FFFFFF&\3c&H0008101E&}"

    for li, ln in enumerate(lines):
        next_start = lines[li + 1][0]["t0"] if li + 1 < len(lines) else max_dur
        for wi, wobj in enumerate(ln):
            ev_s = wobj["t0"]
            if wi + 1 < len(ln):
                ev_e = max(ev_s + 0.05, ln[wi + 1]["t0"])
            else:
                ev_e = min(next_start, wobj["t1"] + 0.35, max_dur)
            if ev_e <= ev_s + 0.02:
                continue
            pieces = []
            for j, x in enumerate(ln):
                esc = _ass_esc(x["w"])
                if j < wi:
                    pieces.append(COL_DONE + esc)
                elif j == wi:
                    pieces.append(COL_LIGHT + esc)
                else:
                    pieces.append(COL_UNLIT + esc)
            events.append(f"Dialogue: 0,{_ass_ts(ev_s)},{_ass_ts(ev_e)},FixedSub,,0,0,0,,{' '.join(pieces)}")

    out_ass.write_text(header + "\n".join(events) + "\n", encoding="utf8")


# ==============================================================================
# 5. LOWER CONSOLE BAR + SPEAKER-SPLIT LIVE WAVEFORMS (MARCUS LEFT / ELENA RIGHT)
# ==============================================================================
def _circle_avatar(path: Path, size: int = 88) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    im = ImageOps.fit(im, (size, size), method=Image.Resampling.LANCZOS, centering=(0.5, 0.22))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    pad = 4
    out = Image.new("RGBA", (size + pad * 2, size + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(out).ellipse((0, 0, size + pad * 2 - 1, size + pad * 2 - 1), fill=GOLD_BRIGHT + (255,))
    out.paste(im, (pad, pad), mask)
    return out


def _font(size: int, bold: bool = False):
    p = "/System/Library/Fonts/HelveticaNeue.ttc"
    if os.path.exists(p):
        try:
            return ImageFont.truetype(p, size, index=1 if bold else 0)
        except Exception:
            pass
    return ImageFont.load_default()


def make_lower_console_bar_png(out_png: Path):
    """Render 1920x244 lower console bar with dedicated left (Marcus) & right (Elena) waveform bays
    and a clean bottom fixed-position subtitle rail."""
    bar = Image.new("RGB", (W, BAR_H), NAVY_DARK)
    d = ImageDraw.Draw(bar)
    d.rectangle([0, 0, W, 4], fill=GOLD)

    av_m = _circle_avatar(BRAND_DIR / "host-marcus-vance.jpg", size=80)
    av_e = _circle_avatar(BRAND_DIR / "host-elena-rostovo.jpg", size=80)
    bar.paste(av_m, (48, 16), av_m)
    bar.paste(av_e, (W - 48 - av_e.width, 16), av_e)

    fn = _font(23, bold=True)
    fr = _font(15, bold=False)

    d.text((146, 18), "Marcus Vance", fill=WHITE, font=fn)
    d.text((146, 48), "Preeminent Market Quant · Senior Desk Analyst", fill=MUTED, font=fr)
    d.text((146, 68), "Medallion Renaissance", fill=GOLD, font=fr)

    rx = W - 146
    d.text((rx - d.textlength("Dr. Elena Rostovo", font=fn), 18), "Dr. Elena Rostovo", fill=WHITE, font=fn)
    r1 = "Art Conservationist & Art Historian · Tenured Professor"
    d.text((rx - d.textlength(r1, font=fr), 48), r1, fill=MUTED, font=fr)
    r2 = "Whitfield University"
    d.text((rx - d.textlength(r2, font=fr), 68), r2, fill=GOLD, font=fr)

    # Dedicated speaker waveform bays directly under Marcus (left) & Elena (right)
    # Left bay: x=48..920 (w=872), y=108..172 (h=64)
    # Right bay: x=1000..1872 (w=872), y=108..172 (h=64)
    d.rounded_rectangle([48, 108, 920, 172], radius=8, fill=(5, 11, 22), outline=(64, 86, 122), width=2)
    d.rounded_rectangle([1000, 108, 1872, 172], radius=8, fill=(5, 11, 22), outline=(64, 86, 122), width=2)
    # Subtle center divider
    d.rectangle([959, 18, 961, 170], fill=(38, 54, 82))
    # Subtle baseline inside each waveform bay
    d.line([(60, 140), (908, 140)], fill=(38, 54, 82), width=1)
    d.line([(1012, 140), (1860, 140)], fill=(38, 54, 82), width=1)
    # Clean subtitle rail background at bottom (y=180..244)
    d.rectangle([0, 180, W, BAR_H], fill=(6, 12, 24))
    d.rectangle([0, 180, W, 182], fill=(32, 48, 76))
    bar.save(out_png, "PNG")


def build_speaker_gated_wavs(
    mixed_arr: np.ndarray,
    raw_speech_arr: np.ndarray,
    sr: int,
    segments: list[dict],
    time_offset: float,
    marcus_wav: Path,
    elena_wav: Path,
    diarize_fn,
    write_wav_fn,
):
    """Use global 13-MFCC vocal-tract diarization to route Marcus's voice to left waveform
    and Elena's voice to right waveform (both gently active during solo music intro/outro)."""
    n_total = len(mixed_arr)
    speech_end = min(n_total, int(time_offset * sr) + len(raw_speech_arr))

    labeled = diarize_fn(raw_speech_arr, sr, segments)
    m_mask = np.zeros(n_total, dtype=np.float32)
    e_mask = np.zeros(n_total, dtype=np.float32)

    # During solo theme intro (before time_offset) and outro tail (after speech_end), pulse both gently
    intro_n = min(n_total, int(time_offset * sr))
    m_mask[:intro_n] = 0.65
    e_mask[:intro_n] = 0.65
    if speech_end < n_total:
        m_mask[speech_end:] = 0.65
        e_mask[speech_end:] = 0.65

    for seg in labeled:
        i0 = max(intro_n, min(n_total, int((seg["start"] + time_offset) * sr)))
        i1 = max(i0, min(n_total, int((seg["end"] + time_offset) * sr)))
        if seg.get("spk", seg.get("speaker", 0)) == 0:
            m_mask[i0:i1] = 1.0
        else:
            e_mask[i0:i1] = 1.0

    # Smooth 45ms moving-average gate so waveform transitions have zero clicks/snaps
    k = max(1, int(0.045 * sr))
    kernel = np.ones(k, dtype=np.float32) / k
    m_mask = np.convolve(m_mask, kernel, mode="same")
    e_mask = np.convolve(e_mask, kernel, mode="same")

    write_wav_fn(marcus_wav, mixed_arr * m_mask[:, None], sr)
    write_wav_fn(elena_wav, mixed_arr * e_mask[:, None], sr)


# ==============================================================================
# 6. FAST GPU ACT COMPOSITOR (SLIDES + SPEAKER WAVEFORMS + PIXEL-LOCKED ASS)
# ==============================================================================
def render_upgraded_act_1080p(
    show: dict,
    act_badge: str,
    act_mixed_arr: np.ndarray,
    raw_speech_arr: np.ndarray,
    sr: int,
    time_offset: float,
    tx_words_data: dict,
    slides: list[dict],
    title_top_png: Path,
    out_mp4: Path,
    work: Path,
    diarize_fn,
    write_wav_fn,
):
    act_dur = len(act_mixed_arr) / sr
    act_tag = re.sub(r"[^a-z0-9]+", "_", act_badge.lower()).strip("_")
    act_dir = work / f"v2_{act_tag}"
    act_dir.mkdir(parents=True, exist_ok=True)

    # 1. Pre-render all 4-state PowerPoint slides in headless Chrome
    slide_states = []
    for si, sl in enumerate(slides):
        pngs = render_slide_states_chrome(show, act_badge, sl, act_dir, si)
        slide_states.append((sl, pngs))

    # Build exact FFmpeg concat timeline for top 1920x836 presentation stage
    concat_lines = []
    # Hold Title Card during intro/stinger + opening 10s
    title_hold = min(max(time_offset + 6.0, 10.0), act_dur * 0.15)
    # Scale title_top_png cleanly to 1920x836 if needed
    title_836 = act_dir / "title_836.png"
    im_t = Image.open(title_top_png).convert("RGB").resize((W, TOP_H), Image.Resampling.LANCZOS)
    im_t.save(title_836, "PNG")
    concat_lines.append(f"file '{title_836}'")
    concat_lines.append(f"duration {title_hold:.3f}")
    cursor = title_hold
    last_png = title_836

    for sl, pngs in slide_states:
        buls = sl.get("bullets") or []
        sl_end_loc = min(act_dur, float(sl["end_sec"]) + time_offset)
        for bi, png in enumerate(pngs):
            t_start = float(buls[bi]["t_sec"]) + time_offset
            t_end = (float(buls[bi + 1]["t_sec"]) + time_offset) if bi + 1 < len(buls) else sl_end_loc
            t_end = min(act_dur, t_end)
            if t_end <= cursor + 0.15:
                continue
            d_span = max(0.25, t_end - max(cursor, t_start))
            concat_lines.append(f"file '{png}'")
            concat_lines.append(f"duration {d_span:.3f}")
            cursor = max(cursor, t_start) + d_span
            last_png = png

    if cursor < act_dur - 0.1:
        concat_lines.append(f"file '{last_png}'")
        concat_lines.append(f"duration {act_dur - cursor:.3f}")
    concat_lines.append(f"file '{last_png}'")
    top_concat = act_dir / "top_slides.txt"
    top_concat.write_text("\n".join(concat_lines) + "\n", encoding="utf8")

    # 2. Write act audio + speaker-gated Marcus & Elena waveform WAVs
    act_wav = act_dir / "act_mix.wav"
    marcus_wav = act_dir / "marcus_wave.wav"
    elena_wav = act_dir / "elena_wave.wav"
    write_wav_fn(act_wav, act_mixed_arr, sr)
    build_speaker_gated_wavs(
        act_mixed_arr, raw_speech_arr, sr,
        tx_words_data.get("segments") or [], time_offset,
        marcus_wav, elena_wav, diarize_fn, write_wav_fn,
    )

    # 3. Render lower console bar + pixel-locked ASS subtitles
    bar_png = act_dir / "console_bar.png"
    make_lower_console_bar_png(bar_png)
    sub_ass = act_dir / "fixed_subtitles.ass"
    build_fixed_position_ass(tx_words_data.get("words") or [], time_offset, sub_ass, act_dur)
    ass_esc = str(sub_ass).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")

    # 4. Single hardware-GPU FFmpeg composite pass:
    #    - Top 1920x836 4-state PowerPoint slides
    #    - Bottom 1920x244 console bar
    #    - Marcus live gold waveform (left bay: x=56, y=TOP_H+112, 856x56)
    #    - Elena live gold waveform (right bay: x=1008, y=TOP_H+112, 856x56)
    #    - Pixel-locked fixed-position ASS color-light subtitles
    fc = (
        f"[0:v]fps=24,format=yuv420p[top];"
        f"[1:v]fps=24,format=yuv420p[bar];"
        f"[top][bar]vstack=inputs=2[base];"
        f"[3:a]showwaves=s=856x56:mode=cline:draw=full:rate=24:colors=0xFFD766|0xE6B43A:scale=sqrt,format=rgba[wfm];"
        f"[4:a]showwaves=s=856x56:mode=cline:draw=full:rate=24:colors=0xFFD766|0xE6B43A:scale=sqrt,format=rgba[wfe];"
        f"[base][wfm]overlay=56:{TOP_H + 112}:shortest=1[b1];"
        f"[b1][wfe]overlay=1008:{TOP_H + 112}:shortest=1,ass='{ass_esc}',format=yuv420p[v]"
    )
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error",
        "-f", "concat", "-safe", "0", "-i", str(top_concat),
        "-loop", "1", "-i", str(bar_png),
        "-i", str(act_wav),
        "-i", str(marcus_wav),
        "-i", str(elena_wav),
        "-filter_complex", fc,
        "-map", "[v]", "-map", "2:a",
        "-t", f"{act_dur:.3f}",
        "-r", "24", "-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "1900k", "-pix_fmt", "yuv420p",
        "-c:a", "aac_at", "-b:a", "192k", "-ar", "44100", "-ac", "2",
        "-shortest",
        str(out_mp4),
    ])
