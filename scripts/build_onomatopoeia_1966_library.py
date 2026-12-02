#!/usr/bin/env python3
"""
1966 BATMAN SITCOM ONOMATOPOEIA LIBRARY BUILDER
Generates authentic 1966 Adam West Batman TV-show / Filmation animation-cel
style comic sound-effect bursts (transparent RGBA PNGs) into:
  panel-profits/scripts/fourth_wall_library/onomatopoeia_1966/

Also exposes `render_batman66_onomatopoeia_rgba()` and `load_or_render_batman66_splat()`
for direct use by Broadcast Motion Engine V6!
"""
import hashlib
import html as html_mod
import math
import random
import re
import sys
from pathlib import Path
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import broadcast_motion_engine_v5 as v5

LIB_DIR = Path(__file__).resolve().parent / "fourth_wall_library" / "onomatopoeia_1966"

# Authentic 1966 Adam West Batman TV-Show fight-card palette presets
# (burst_outer, burst_inner, text_fill, sub_bg, sub_fill, tilt_deg, shape_mode)
BATMAN66_PRESETS = {
    "POW!":    ("#FF8C14", "#FFD52E", "#FFFFFF", "#111116", "#FFE42E", -14, "jagged_spikes"),
    "BAM!":    ("#FFE01A", "#FFF68F", "#E61B29", "#111116", "#FFFFFF", -10, "jagged_spikes"),
    "WHAM!":   ("#E91E2F", "#FF6B2B", "#FFE429", "#111116", "#FFFFFF", -8,  "double_burst"),
    "BIFF!":   ("#00C4FF", "#7AF0FF", "#FFE429", "#E91E2F", "#FFFFFF", -12, "jagged_spikes"),
    "ZAP!":    ("#FFE600", "#00D8FF", "#FF1E38", "#111116", "#FFE600", -11, "lightning_burst"),
    "BOOM!":   ("#FF4D1A", "#FFD629", "#FFF34D", "#111116", "#FFFFFF", -6,  "double_burst"),
    "CRACK!":  ("#B8FF00", "#EEFF70", "#E91E2F", "#111116", "#FFE600", -9,  "lightning_burst"),
    "SOCK!":   ("#FF1E7A", "#FF85B8", "#FFE629", "#111116", "#FFFFFF", -13, "jagged_spikes"),
    "THWACK!": ("#1C6BFF", "#5EB0FF", "#FFE429", "#E91E2F", "#FFFFFF", -8,  "double_burst"),
    "ZONK!":   ("#8A2BFF", "#C485FF", "#E8FF1A", "#111116", "#FFFFFF", -12, "jagged_spikes"),
    "KA-POW!": ("#E91E2F", "#FFE01A", "#FFFFFF", "#111116", "#FFE429", -9,  "double_burst"),
    "CRASH!":  ("#FF5A14", "#FFBB29", "#FFF038", "#111116", "#FFFFFF", -7,  "lightning_burst"),
    "THUD!":   ("#FFB31A", "#FFE366", "#D91A2A", "#111116", "#FFFFFF", -4,  "cloud_burst"),
    "CLANG!":  ("#2BD4FF", "#BDF4FF", "#E91E2F", "#111116", "#FFE429", -10, "jagged_spikes"),
    "THWIP!":  ("#1D64FF", "#66C2FF", "#FFFFFF", "#E91E2F", "#FFE429", -13, "lightning_burst"),
    "BAMF!":   ("#9A2BFF", "#DF9EFF", "#FFE824", "#111116", "#FFFFFF", -9,  "cloud_burst"),
    "ZOWIE!":  ("#FF2E88", "#00D8FF", "#FFE824", "#111116", "#FFFFFF", -11, "double_burst"),
    "OUCH!":    ("#FF941A", "#FFE047", "#E61B29", "#111116", "#FFFFFF", -10, "jagged_spikes"),
    "WOW!":     ("#FF8C14", "#FFF066", "#FFE429", "#111116", "#FFFFFF", -9,  "double_burst"),
    "TOUCHÉ!":  ("#FF4D1A", "#FFAA1A", "#FFF8DC", "#111116", "#FFE429", -8,  "jagged_spikes"),
    "SPLATT!":  ("#B8321A", "#FF7B29", "#D4FF1A", "#111116", "#FFFFFF", -11, "cloud_burst"),
    "KER-PLOP!":("#00C4FF", "#7AF0FF", "#111116", "#FFE429", "#111116", -7,  "cloud_burst"),
    "BANG!":    ("#E91E2F", "#FF6B2B", "#62E600", "#111116", "#FFE429", -10, "double_burst"),
    "WTF?!":    ("#FF2233", "#FF9A1A", "#FFFFFF", "#FFE429", "#111116", -11, "double_burst"),
    "WHAT?!":  ("#00C8FF", "#FFE429", "#FFFFFF", "#E91E2F", "#FFFFFF", -10, "jagged_spikes"),
    "ROBBED!": ("#E91E2F", "#FF8C14", "#FFE824", "#111116", "#FFFFFF", -8,  "double_burst"),
}

# ---- FULL BATMAN '66 FANDOM ROSTER + COMIC CLASSICS (auto-styled with rotating pop palettes) ----
_EXTRA_WORDS = [
    "AWK!", "BLOOP!", "BLURP!", "BOFF!", "BONK!", "CLASH!", "CLANK!", "CLUNK!", "CRRAACK!", "CRUNCH!",
    "EEE-YOW!", "FLRBBBBB!", "GLIPP!", "GLURPP!", "KAPOW!", "KLONK!", "KLUNK!", "OOOFF!", "OWWW!", "PAM!",
    "QUNCH!", "RAKKK!", "RIP!", "SLOSH!", "SWAAP!", "SWISH!", "THUNK!", "THWAPE!", "TWAPP!", "UGGH!",
    "URKK!", "VRONK!", "WHACK!", "WHAMM!", "WHAP!", "ZAM!", "ZGRUPPP!", "ZLONK!", "ZLOPP!", "ZLOTT!",
    "ZOK!", "ZWAPP!", "ZZWAP!", "SWOOSH!", "WHOOSH!", "BOING!", "SPLAT!", "SMASH!", "KABOOM!", "SPLASH!",
    "SLAM!", "ZING!", "SNAP!", "POP!", "SIZZLE!", "AIEEE!", "ZOOM!", "THWAP!", "KRAK!", "FWOOSH!",
    "CRUNCH!", "BLAM!", "KLAK!", "SPLOOSH!", "ARGH!", "GULP!", "HUH?!", "GASP!", "YIKES!", "EGAD!",
]
_POP_PALETTES = [
    ("#FF8C14", "#FFD52E", "#FFFFFF", "#111116", "#FFE42E"),
    ("#FFE01A", "#FFF68F", "#E61B29", "#111116", "#FFFFFF"),
    ("#E91E2F", "#FF6B2B", "#FFE429", "#111116", "#FFFFFF"),
    ("#00C4FF", "#7AF0FF", "#FFE429", "#E91E2F", "#FFFFFF"),
    ("#B8FF00", "#EEFF70", "#E91E2F", "#111116", "#FFE600"),
    ("#FF1E7A", "#FF85B8", "#FFE629", "#111116", "#FFFFFF"),
    ("#1C6BFF", "#5EB0FF", "#FFE429", "#E91E2F", "#FFFFFF"),
    ("#8A2BFF", "#C485FF", "#E8FF1A", "#111116", "#FFFFFF"),
    ("#2BD4FF", "#BDF4FF", "#E91E2F", "#111116", "#FFE429"),
    ("#FF5A14", "#FFBB29", "#FFF038", "#111116", "#FFFFFF"),
]
_SHAPES = ["jagged_spikes", "double_burst", "lightning_burst", "cloud_burst"]
for _i, _w in enumerate(_EXTRA_WORDS):
    if _w in BATMAN66_PRESETS:
        continue
    _p = _POP_PALETTES[_i % len(_POP_PALETTES)]
    _shape = "cloud_burst" if _w in ("SPLAT!", "SPLASH!", "SPLOOSH!", "SLOSH!", "BLOOP!", "BLURP!", "GLURPP!", "GLIPP!", "GULP!") else _SHAPES[_i % 3]
    BATMAN66_PRESETS[_w] = (_p[0], _p[1], _p[2], _p[3], _p[4], -6 - (_i * 3) % 9, _shape)

COLOR_FALLBACK_PRESETS = {
    "crimson": ("#E91E2F", "#FF8C14", "#FFFFFF", "#111116", "#FFE429", -10, "double_burst"),
    "gold":    ("#FF8C14", "#FFD52E", "#FFFFFF", "#111116", "#FFE429", -12, "jagged_spikes"),
    "cerulean":("#00C4FF", "#7AF0FF", "#FFE429", "#111116", "#FFFFFF", -11, "lightning_burst"),
}


def slug_for_word(word: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "_", word.lower()).strip("_")
    return s or "splat"


def _make_jagged_star_points(cx: float, cy: float, rx_out: float, ry_out: float, rx_in: float, ry_in: float,
                             n_spikes: int, rng: random.Random, sharp_long: bool = True) -> str:
    pts = []
    total = n_spikes * 2
    for i in range(total):
        base_a = (i / total) * math.tau - math.pi / 2.0
        jitter_a = rng.uniform(-0.075, 0.075)
        a = base_a + jitter_a
        if i % 2 == 0:
            # Outer spike — authentic 1966 Batman asymmetric long & short razor spikes!
            mult = rng.uniform(0.82, 1.24) if sharp_long else rng.uniform(0.90, 1.12)
            # Make every 3rd or 4th spike dramatically long like the Robin POW! cel
            if sharp_long and (i // 2) % 3 == 0:
                mult = rng.uniform(1.12, 1.30)
            x = cx + math.cos(a) * rx_out * mult
            y = cy + math.sin(a) * ry_out * mult
        else:
            # Deep sharp valley
            mult = rng.uniform(0.76, 1.04)
            x = cx + math.cos(a) * rx_in * mult
            y = cy + math.sin(a) * ry_in * mult
        pts.append(f"{x:.1f},{y:.1f}")
    return " ".join(pts)


def _make_cloud_burst_path(cx: float, cy: float, rx: float, ry: float, n_puffs: int, rng: random.Random) -> str:
    """Classic comic impact cloud (THUD! / BAMF!) made of plump scalloped ink arcs."""
    anchors = []
    for i in range(n_puffs):
        a = (i / n_puffs) * math.tau
        m = rng.uniform(0.88, 1.12)
        anchors.append((cx + math.cos(a) * rx * m, cy + math.sin(a) * ry * m))
    d = [f"M {anchors[0][0]:.1f} {anchors[0][1]:.1f}"]
    for i in range(n_puffs):
        x0, y0 = anchors[i]
        x1, y1 = anchors[(i + 1) % n_puffs]
        mx, my = (x0 + x1) * 0.5, (y0 + y1) * 0.5
        dx, dy = mx - cx, my - cy
        dist = math.hypot(dx, dy) or 1.0
        push = rng.uniform(54.0, 82.0)
        qx = mx + (dx / dist) * push
        qy = my + (dy / dist) * push
        d.append(f"Q {qx:.1f} {qy:.1f} {x1:.1f} {y1:.1f}")
    d.append("Z")
    return " ".join(d)


def render_batman66_onomatopoeia_rgba(
    word: str,
    sub: str = "",
    color_key: str = "gold",
    out_png: Path | None = None,
    force: bool = False,
) -> Image.Image:
    """Render an authentic 1966 Adam West Batman sitcom fight-card onomatopoeia PNG (transparent RGBA)."""
    w_clean = word.strip().upper()
    s_clean = sub.strip().upper()
    if out_png is not None and out_png.exists() and out_png.stat().st_size > 4000 and not force:
        return Image.open(out_png).convert("RGBA")

    preset = BATMAN66_PRESETS.get(w_clean) or COLOR_FALLBACK_PRESETS.get(color_key, COLOR_FALLBACK_PRESETS["gold"])
    c_out, c_in, c_txt, c_sub_bg, c_sub_fg, tilt, shape_mode = preset

    seed_int = int(hashlib.md5(f"batman66:{w_clean}:{s_clean}".encode("utf8")).hexdigest()[:8], 16)
    rng = random.Random(seed_int)

    cw, ch = 820, 520
    cx, cy = cw * 0.5, ch * 0.49

    # Dynamic typography sizing so short words (POW!, BAM!) are huge and 7-char words (THWACK!, ROBBED!) fit cleanly
    n_ch = len(w_clean)
    if n_ch >= 9:
        fsz = 70
    elif n_ch == 8:
        fsz = 82
    elif n_ch <= 4:
        fsz = 148
    elif n_ch == 5:
        fsz = 132
    elif n_ch == 6:
        fsz = 114
    else:
        fsz = 96

    # Build authentic 1966 starburst geometry
    bg_shapes = []
    if shape_mode == "cloud_burst":
        p_outer = _make_cloud_burst_path(cx, cy, 250, 145, 11, rng)
        p_inner = _make_jagged_star_points(cx, cy, 240, 142, 145, 86, 13, rng, sharp_long=False)
        bg_shapes.append(f'<path d="{p_outer}" fill="{c_out}" stroke="#08080A" stroke-width="10" stroke-linejoin="round"/>')
        bg_shapes.append(f'<polygon points="{p_inner}" fill="{c_in}" stroke="#08080A" stroke-width="6" stroke-linejoin="miter"/>')
    elif shape_mode == "double_burst":
        pts_back = _make_jagged_star_points(cx, cy, 325, 196, 185, 112, 16, rng, sharp_long=True)
        pts_mid = _make_jagged_star_points(cx, cy, 252, 148, 152, 92, 13, rng, sharp_long=False)
        bg_shapes.append(f'<polygon points="{pts_back}" fill="url(#radBurst)" stroke="#08080A" stroke-width="11" stroke-linejoin="miter"/>')
        bg_shapes.append(f'<polygon points="{pts_mid}" fill="{c_in}" stroke="#08080A" stroke-width="6" stroke-linejoin="miter"/>')
    elif shape_mode == "lightning_burst":
        pts_back = _make_jagged_star_points(cx, cy, 336, 198, 168, 96, 17, rng, sharp_long=True)
        pts_in = _make_jagged_star_points(cx, cy, 224, 132, 134, 78, 11, rng, sharp_long=False)
        bg_shapes.append(f'<polygon points="{pts_back}" fill="url(#radBurst)" stroke="#08080A" stroke-width="11" stroke-linejoin="miter"/>')
        bg_shapes.append(f'<polygon points="{pts_in}" fill="{c_in}" stroke="#08080A" stroke-width="5.5" stroke-linejoin="miter"/>')
        # Add 2 crisp 1966 comic lightning bolts shooting off corners
        bg_shapes.append(
            f'<polygon points="108,82 174,126 150,142 204,186 138,154 156,136" fill="#FFE824" stroke="#08080A" stroke-width="6" stroke-linejoin="miter"/>'
        )
        bg_shapes.append(
            f'<polygon points="712,422 642,374 666,356 610,312 678,346 658,364" fill="#FFE824" stroke="#08080A" stroke-width="6" stroke-linejoin="miter"/>'
        )
    else:
        # Classic Robin POW! razor-sharp asymmetrical 15-spike burst!
        pts_main = _make_jagged_star_points(cx, cy, 332, 198, 162, 98, 15, rng, sharp_long=True)
        bg_shapes.append(f'<polygon points="{pts_main}" fill="url(#radBurst)" stroke="#08080A" stroke-width="11" stroke-linejoin="miter"/>')

    # Crisp 1966 action speed-ticks & comic impact diamonds flying off the perimeter
    accents = []
    for ai in range(10):
        ang = (ai / 10.0) * math.tau + rng.uniform(-0.18, 0.18)
        r0 = rng.uniform(225, 265)
        r1 = r0 + rng.uniform(42, 74)
        x0, y0 = cx + math.cos(ang) * r0 * 1.18, cy + math.sin(ang) * r0 * 0.72
        x1, y1 = cx + math.cos(ang) * r1 * 1.18, cy + math.sin(ang) * r1 * 0.72
        if ai % 3 == 0:
            # Small 4-point pop-art impact star
            sx, sy = x1, y1
            sr = rng.uniform(13, 21)
            s_pts = (
                f"{sx:.1f},{sy-sr:.1f} {sx+sr*0.32:.1f},{sy-sr*0.32:.1f} "
                f"{sx+sr:.1f},{sy:.1f} {sx+sr*0.32:.1f},{sy+sr*0.32:.1f} "
                f"{sx:.1f},{sy+sr:.1f} {sx-sr*0.32:.1f},{sy+sr*0.32:.1f} "
                f"{sx-sr:.1f},{sy:.1f} {sx-sr*0.32:.1f},{sy-sr*0.32:.1f}"
            )
            accents.append(f'<polygon points="{s_pts}" fill="{c_in}" stroke="#08080A" stroke-width="4"/>')
        else:
            accents.append(
                f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" '
                f'stroke="#08080A" stroke-width="{rng.uniform(4.5, 7.0):.1f}" stroke-linecap="round"/>'
            )

    # Optional comic punchline callout ribbon (e.g. "$10 A PAGE" / "99.9% DESTROYED")
    sub_svg = ""
    if s_clean:
        sub_svg = f"""
        <g transform="translate({cx:.0f}, {cy + 132:.0f}) rotate({tilt * 0.35:.1f})">
          <rect x="-195" y="-28" width="390" height="56" rx="8" fill="{c_sub_bg}" stroke="#08080A" stroke-width="7"/>
          <text x="0" y="12" text-anchor="middle"
                font-family="'Impact','Arial Black',sans-serif" font-weight="900" font-size="34"
                letter-spacing="3" fill="{c_sub_fg}">{html_mod.escape(s_clean)}</text>
        </g>"""

    # Hand-lettered 1966 Batman chunky 3D-extruded block lettering (thick black cel outline + hard shadow!)
    w_esc = html_mod.escape(w_clean)
    text_y = cy + (26 if s_clean else 46)

    html_doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {cw}px; height: {ch}px; overflow: hidden; background: transparent;
}}
</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="{cw}" height="{ch}" viewBox="0 0 {cw} {ch}">
  <defs>
    <radialGradient id="radBurst" cx="50%" cy="48%" r="58%">
      <stop offset="0%" stop-color="{c_in}"/>
      <stop offset="52%" stop-color="{c_out}"/>
      <stop offset="100%" stop-color="{c_out}"/>
    </radialGradient>
    <pattern id="halftone66" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
      <circle cx="4" cy="4" r="2.1" fill="#08080A" fill-opacity="0.11"/>
    </pattern>
  </defs>

  <!-- Subtle hard black cel drop shadow behind starburst -->
  <g transform="translate(10, 12)" opacity="0.52">
    {''.join(bg_shapes).replace('url(#radBurst)', '#08080A').replace(c_out, '#08080A').replace(c_in, '#08080A')}
  </g>

  <!-- Main 1966 Batman Pop-Art Starburst -->
  <g>
    {''.join(bg_shapes)}
    <!-- Light vintage 1966 newsprint halftone texture clipped softly inside -->
    <ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="205" ry="118" fill="url(#halftone66)"/>
  </g>

  <!-- Speed-ticks & Pop Stars -->
  <g>{''.join(accents)}</g>

  <!-- 1966 Chunky Angled Block Typography with 3D Cel Extrusion & Thick Black Ink Outline -->
  <g transform="translate({cx:.0f}, {text_y:.0f}) rotate({tilt:.1f}) skewX(-8)">
    <!-- Solid 3D black comic extrusion layers -->
    <text x="11" y="13" text-anchor="middle"
          font-family="'Impact','Bangers','Arial Black',sans-serif" font-weight="900" font-size="{fsz}"
          letter-spacing="4" fill="#08080A" stroke="#08080A" stroke-width="24" stroke-linejoin="round">{w_esc}</text>
    <text x="6" y="7" text-anchor="middle"
          font-family="'Impact','Bangers','Arial Black',sans-serif" font-weight="900" font-size="{fsz}"
          letter-spacing="4" fill="#08080A" stroke="#08080A" stroke-width="22" stroke-linejoin="round">{w_esc}</text>
    <!-- Crisp main hand-lettered ink face -->
    <text x="0" y="0" text-anchor="middle"
          font-family="'Impact','Bangers','Arial Black',sans-serif" font-weight="900" font-size="{fsz}"
          letter-spacing="4" fill="{c_txt}" stroke="#08080A" stroke-width="18"
          stroke-linejoin="round" paint-order="stroke fill">{w_esc}</text>
  </g>
  {sub_svg}
</svg>
</body></html>"""

    tmp_p = out_png if out_png is not None else (LIB_DIR / f"_tmp_{slug_for_word(w_clean)}.png")
    tmp_p.parent.mkdir(parents=True, exist_ok=True)
    v5._chrome_rgba_png(html_doc, cw, ch, tmp_p)
    im = Image.open(tmp_p).convert("RGBA")
    bbox = im.getbbox()
    if bbox:
        pad = 8
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(im.width, bbox[2] + pad)
        y1 = min(im.height, bbox[3] + pad)
        im = im.crop((x0, y0, x1, y1))
        im.save(tmp_p)
    return im


def load_or_render_batman66_splat(word: str, sub: str = "", color_key: str = "gold", out_png: Path | None = None) -> Image.Image:
    """Load pre-built PNG from the 1966 Batman library when no custom sub-ribbon is set,
    otherwise render on the fly in exact 1966 Batman fight-card style."""
    w_clean = word.strip().upper()
    s_clean = sub.strip().upper()
    if not s_clean:
        lib_p = LIB_DIR / f"{slug_for_word(w_clean)}.png"
        if lib_p.exists() and lib_p.stat().st_size > 4000:
            return Image.open(lib_p).convert("RGBA")
    return render_batman66_onomatopoeia_rgba(w_clean, s_clean, color_key, out_png=out_png)


def build_full_library(force: bool = True) -> Path:
    LIB_DIR.mkdir(parents=True, exist_ok=True)
    built = []
    for word in BATMAN66_PRESETS:
        out_p = LIB_DIR / f"{slug_for_word(word)}.png"
        im = render_batman66_onomatopoeia_rgba(word, "", "gold", out_png=out_p, force=force)
        built.append((word, out_p, im))
        print(f"  [1966 LIB] {word:<8} -> {out_p.name} ({im.size[0]}x{im.size[1]})", flush=True)

    # Render a clean 7x3 contact sheet for instant visual QA
    cols, rows = 8, math.ceil(len(built) / 8)
    cell_w, cell_h = 300, 200
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), (14, 22, 38))
    draw = ImageDraw.Draw(sheet)
    for idx, (word, _, im) in enumerate(built):
        r, c = divmod(idx, cols)
        x0, y0 = c * cell_w, r * cell_h
        draw.rectangle([x0 + 6, y0 + 6, x0 + cell_w - 6, y0 + cell_h - 6], outline=(56, 78, 114), width=2)
        im_copy = im.copy()
        im_copy.thumbnail((cell_w - 30, cell_h - 30), Image.Resampling.LANCZOS)
        sheet.paste(im_copy, (x0 + (cell_w - im_copy.width) // 2, y0 + (cell_h - im_copy.height) // 2), im_copy)
    sheet_p = LIB_DIR / "_CONTACT_SHEET_1966_BATMAN_ONOMATOPOEIA.jpg"
    sheet.save(sheet_p, quality=92)
    print(f"[1966 LIB] Built {len(built)} transparent RGBA bursts + contact sheet -> {sheet_p}", flush=True)
    return sheet_p


if __name__ == "__main__":
    build_full_library(force=True)
