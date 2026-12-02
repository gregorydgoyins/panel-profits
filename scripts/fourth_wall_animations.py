#!/usr/bin/env python3
"""
FOURTH-WALL ANIMATION LIBRARY (procedural, 24fps, drawn OVER the presentation stage)

Each animation is created with  make(name, params, seed)  and exposes:
    .dur                         seconds
    .render(frame_np, t_rel)     -> frame_np   (t_rel = seconds since the animation started)

Catalog (the V6 Creative Director picks from CATALOG; reusable across every episode):
  number_swarm   fat / skinny / red / black / green / sexy-script numbers fly across the stage
  greek_swarm    delta, beta, theta, sigma, alpha, gamma, lambda... swarm (quant "Greek letters")
  matrix_rain    green falling code curtain ("matrix code falling from the ceiling")
  speed_whoosh   white/yellow/cyan speedlines whip across the stage (pairs with SWOOSH!/ZOOM!)
  halftone_flash expanding Ben-Day halftone shock-wave (pairs with BOOM!/KABOOM!)
  ticker_crash   red candlesticks collapse under a plunging arrow
  ticker_moon    green candlesticks rocket upward
  balloon_pop    comic speech balloon pops over a host with a quoted spoken line
"""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1920, 1080
TOP_H = 696

SUP = Path("/System/Library/Fonts/Supplemental")
FONT_FILES = {
    "impact": (SUP / "Impact.ttf", 0),
    "arialblack": (SUP / "Arial Black.ttf", 0),
    "didot": (SUP / "Didot.ttc", 0),
    "snell": (SUP / "SnellRoundhand.ttc", 0),
    "helv": (Path("/System/Library/Fonts/HelveticaNeue.ttc"), 0),
    "courier": (SUP / "Courier New Bold.ttf", 0),
    "chalk": (SUP / "Chalkduster.ttf", 0),
    "arialbold": (SUP / "Arial Bold.ttf", 0),
    "timesbold": (SUP / "Times New Roman Bold.ttf", 0),
    "georgiabold": (SUP / "Georgia Bold.ttf", 0),
}
_font_cache: dict = {}


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    key = (name, size)
    if key not in _font_cache:
        path, idx = FONT_FILES.get(name, FONT_FILES["arialblack"])
        try:
            _font_cache[key] = ImageFont.truetype(str(path), size, index=idx)
        except Exception:
            _font_cache[key] = ImageFont.truetype(str(FONT_FILES["arialblack"][0]), size)
    return _font_cache[key]


def glyph_sprite(ch: str, fname: str, size: int, fill, stroke, stroke_w: int, squash: float = 1.0) -> Image.Image:
    f = font(fname, size)
    pad = stroke_w + 8
    bb = f.getbbox(ch, stroke_width=stroke_w)
    w, h = max(8, bb[2] - bb[0] + pad * 2), max(8, bb[3] - bb[1] + pad * 2)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.text((pad - bb[0], pad - bb[1]), ch, font=f, fill=fill, stroke_width=stroke_w, stroke_fill=stroke)
    if squash != 1.0:
        im = im.resize((max(8, int(w * squash)), h), Image.Resampling.LANCZOS)
    return im


def ease_out_back(u: float) -> float:
    c1, c3 = 1.70158, 2.70158
    u = max(0.0, min(1.0, u))
    return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2


def _paste_center(base: Image.Image, spr: Image.Image, cx: int, cy: int, alpha: float = 1.0):
    if alpha < 0.99:
        a = np.array(spr)
        a[:, :, 3] = (a[:, :, 3].astype(np.float32) * max(0.0, alpha)).astype(np.uint8)
        spr = Image.fromarray(a, "RGBA")
    base.paste(spr, (cx - spr.width // 2, cy - spr.height // 2), spr)


# --------------------------------------------------------------------------------------
# Sprite swarms (numbers & Greek letters)
# --------------------------------------------------------------------------------------
NUMBER_STYLES = {
    # name: (font, size, fill, stroke, stroke_w, squash)
    "fat_red":      ("impact", 230, (230, 38, 52), (8, 8, 12), 11, 1.0),
    "fat_green":    ("arialblack", 190, (40, 205, 95), (8, 8, 12), 10, 1.0),
    "fat_gold":     ("impact", 220, (250, 204, 40), (8, 8, 12), 11, 1.0),
    "skinny_black": ("helv", 300, (10, 10, 14), (245, 245, 245), 6, 0.42),
    "skinny_white": ("helv", 300, (250, 250, 250), (10, 10, 14), 4, 0.42),
    "sexy_script":  ("snell", 270, (255, 62, 150), (255, 255, 255), 5, 1.0),
    "sexy_gold":    ("didot", 260, (250, 204, 40), (90, 20, 50), 5, 0.9),
}
GREEK_STYLES = {
    "delta":  ("Δ", "DELTA"), "beta": ("β", "BETA"), "theta": ("θ", "THETA"), "sigma": ("σ", "SIGMA"),
    "alpha":  ("α", "ALPHA"), "gamma": ("γ", "GAMMA"), "lambda": ("λ", "LAMBDA"), "mu": ("μ", "MU"),
    "rho":    ("ρ", "RHO"), "phi": ("Φ", "PHI"), "omega": ("Ω", "OMEGA"), "pi": ("π", "PI"),
    "vega":   ("ν", "VEGA"), "epsilon": ("ε", "EPSILON"),
}
GREEK_ORDER = ["delta", "beta", "theta", "sigma", "alpha", "gamma", "lambda", "rho", "phi", "omega", "pi", "mu"]
GREEK_COLORS = [(250, 204, 40), (56, 189, 248), (230, 38, 52), (40, 205, 95), (255, 62, 150), (250, 250, 250)]


class SpriteSwarm:
    def __init__(self, sprites: list[Image.Image], direction: str, dur: float, seed: int, n: int):
        rng = random.Random(seed)
        self.dur = dur
        self.items = []
        for i in range(n):
            spr = sprites[i % len(sprites)]
            sc = rng.uniform(0.55, 1.1)
            x = rng.uniform(140, W - 140)
            y = rng.uniform(110, TOP_H - 110)
            t0 = rng.uniform(0.0, dur * 0.45)
            life = rng.uniform(1.5, 2.3)
            if direction == "rise":
                vx, vy = rng.uniform(-30, 30), rng.uniform(-170, -90)
                y = rng.uniform(TOP_H * 0.45, TOP_H - 60)
            elif direction == "fall":
                vx, vy = rng.uniform(-30, 30), rng.uniform(90, 170)
                y = rng.uniform(60, TOP_H * 0.5)
            else:  # burst from center
                ang = rng.uniform(0, math.tau)
                sp = rng.uniform(150, 330)
                vx, vy = math.cos(ang) * sp, math.sin(ang) * sp * 0.7
                x, y = W / 2 + rng.uniform(-60, 60), TOP_H / 2 + rng.uniform(-40, 40)
            self.items.append(dict(spr=spr, sc=sc, x=x, y=y, vx=vx, vy=vy, t0=t0, life=life,
                                   rot0=rng.uniform(-25, 25), rotv=rng.uniform(-30, 30)))

    def render(self, frame_np: np.ndarray, t: float) -> np.ndarray:
        base = Image.fromarray(frame_np, "RGB").convert("RGBA")
        for it in self.items:
            lt = t - it["t0"]
            if lt < 0 or lt > it["life"]:
                continue
            pop = ease_out_back(lt / 0.28)
            fade = 1.0 if lt < it["life"] - 0.4 else max(0.0, (it["life"] - lt) / 0.4)
            sc = it["sc"] * max(0.05, pop)
            spr = it["spr"]
            spr = spr.resize((max(8, int(spr.width * sc)), max(8, int(spr.height * sc))), Image.Resampling.BILINEAR)
            spr = spr.rotate(it["rot0"] + it["rotv"] * lt, resample=Image.Resampling.BILINEAR, expand=True)
            cx = int(it["x"] + it["vx"] * lt)
            cy = int(it["y"] + it["vy"] * lt + 7 * math.sin(lt * 5 + it["x"]))
            _paste_center(base, spr, cx, cy, fade)
        return np.array(base.convert("RGB"), dtype=np.uint8)


def make_number_swarm(params: dict, seed: int):
    style = str(params.get("style", "mixed"))
    names = list(NUMBER_STYLES) if style == "mixed" else [style if style in NUMBER_STYLES else "fat_red"]
    values = [str(v) for v in (params.get("values") or []) if str(v).strip()]
    rng = random.Random(seed)
    sprites = []
    for i in range(14):
        nm = names[i % len(names)]
        fn, sz, fill, st, sw, sq = NUMBER_STYLES[nm]
        txt = values[i % len(values)] if values else str(rng.choice([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]))
        if len(txt) > 6:
            txt = txt[:6]
        sprites.append(glyph_sprite(txt, fn, sz if len(txt) == 1 else int(sz * 0.62), fill, st, sw, sq))
    return SpriteSwarm(sprites, params.get("direction", "rise"), 3.4, seed, 15)


def make_greek_swarm(params: dict, seed: int):
    wanted = [str(g).lower() for g in (params.get("letters") or []) if str(g).lower() in GREEK_STYLES]
    order = wanted or GREEK_ORDER[:8]
    sprites = []
    for i in range(14):
        key = order[i % len(order)]
        ch, label = GREEK_STYLES[key]
        col = GREEK_COLORS[i % len(GREEK_COLORS)]
        fn = "timesbold" if i % 2 == 0 else "arialbold"
        g = glyph_sprite(ch, fn, 230, col, (8, 8, 12), 9)
        lab = glyph_sprite(label, "arialblack", 34, (250, 250, 250), (8, 8, 12), 4)
        sheet = Image.new("RGBA", (max(g.width, lab.width), g.height + lab.height - 6), (0, 0, 0, 0))
        sheet.paste(g, ((sheet.width - g.width) // 2, 0), g)
        sheet.paste(lab, ((sheet.width - lab.width) // 2, g.height - 6), lab)
        sprites.append(sheet)
    return SpriteSwarm(sprites, params.get("direction", "burst"), 3.4, seed, 14)


# --------------------------------------------------------------------------------------
# Matrix rain
# --------------------------------------------------------------------------------------
class MatrixRain:
    dur = 4.2

    def __init__(self, params: dict, seed: int):
        rng = random.Random(seed)
        self.f = font("courier", 34)
        chars = "01ΔβθσαγλμπΩ0123456789"
        self.cols = []
        for x in range(10, W, 30):
            self.cols.append(dict(x=x, speed=rng.uniform(380, 900), start=rng.uniform(-0.2, 0.9),
                                  off=rng.uniform(0, 400),
                                  seq=[rng.choice(chars) for _ in range(40)]))

    def render(self, frame_np: np.ndarray, t: float) -> np.ndarray:
        env = min(1.0, t / 0.5, max(0.0, (self.dur - t) / 0.6))
        ov = Image.new("RGBA", (W, TOP_H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        d.rectangle([0, 0, W, TOP_H], fill=(0, 24, 8, int(150 * env)))
        for c in self.cols:
            lt = t - c["start"]
            if lt < 0:
                continue
            head = c["off"] * 0 + lt * c["speed"] - 40
            for k in range(16):
                y = head - k * 28
                if y < -30 or y > TOP_H:
                    continue
                ch = c["seq"][(int(y // 28) + k) % 40]
                if k == 0:
                    col = (220, 255, 225, int(255 * env))
                else:
                    col = (60, 255 - min(150, k * 9), 90, int(max(90, 255 - k * 10) * env))
                d.text((c["x"], y), ch, font=self.f, fill=col)
        base = Image.fromarray(frame_np, "RGB").convert("RGBA")
        base.alpha_composite(ov, (0, 0))
        return np.array(base.convert("RGB"), dtype=np.uint8)


# --------------------------------------------------------------------------------------
# Speed whoosh
# --------------------------------------------------------------------------------------
class SpeedWhoosh:
    dur = 1.1

    def __init__(self, params: dict, seed: int):
        rng = random.Random(seed)
        self.dir = -1 if params.get("direction") == "left" else 1
        cols = [(255, 255, 255), (255, 228, 40), (80, 220, 255), (255, 255, 255)]
        self.lines = [dict(y=rng.randint(20, TOP_H - 20), ln=rng.randint(380, 1100), w=rng.randint(3, 9),
                           t0=rng.uniform(0, 0.35), sp=rng.uniform(3200, 5200), col=cols[i % 4])
                      for i in range(30)]

    def render(self, frame_np: np.ndarray, t: float) -> np.ndarray:
        ov = Image.new("RGBA", (W, TOP_H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for L in self.lines:
            lt = t - L["t0"]
            if lt < 0:
                continue
            head = lt * L["sp"] - 200 if self.dir == 1 else W + 200 - lt * L["sp"]
            tail = head - self.dir * L["ln"]
            for seg in range(6):
                a = int(230 * (1 - seg / 6))
                x0 = head - self.dir * L["ln"] * seg / 6
                x1 = head - self.dir * L["ln"] * (seg + 1) / 6
                d.line([(x0, L["y"]), (x1, L["y"])], fill=L["col"] + (a,), width=L["w"])
        base = Image.fromarray(frame_np, "RGB").convert("RGBA")
        base.alpha_composite(ov, (0, 0))
        return np.array(base.convert("RGB"), dtype=np.uint8)


# --------------------------------------------------------------------------------------
# Halftone flash
# --------------------------------------------------------------------------------------
class HalftoneFlash:
    dur = 1.2

    def __init__(self, params: dict, seed: int):
        c = str(params.get("color", "crimson"))
        self.col = {"crimson": (230, 38, 52), "gold": (250, 204, 40), "cerulean": (56, 189, 248),
                    "magenta": (255, 62, 150)}.get(c, (230, 38, 52))

    def render(self, frame_np: np.ndarray, t: float) -> np.ndarray:
        u = t / self.dur
        wave = u * 1500
        fade = max(0.0, 1.0 - u) ** 0.8
        ov = Image.new("RGBA", (W, TOP_H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        cx, cy, sp = W / 2, TOP_H / 2, 30
        for gy in range(0, TOP_H + sp, sp):
            for gx in range(0, W + sp, sp):
                dist = math.hypot(gx - cx, (gy - cy) * 1.5)
                r = (wave - dist) / 36.0
                if r <= 0:
                    continue
                r = min(r, 15) * fade
                if r < 1:
                    continue
                d.ellipse([gx - r, gy - r, gx + r, gy + r], fill=self.col + (int(200 * fade),))
        base = Image.fromarray(frame_np, "RGB").convert("RGBA")
        if u < 0.12:
            flash = Image.new("RGBA", (W, TOP_H), (255, 255, 255, int(150 * (1 - u / 0.12))))
            base.alpha_composite(flash, (0, 0))
        base.alpha_composite(ov, (0, 0))
        return np.array(base.convert("RGB"), dtype=np.uint8)


# --------------------------------------------------------------------------------------
# Ticker crash / moon
# --------------------------------------------------------------------------------------
class Ticker:
    dur = 3.2

    def __init__(self, params: dict, seed: int, up: bool):
        rng = random.Random(seed)
        self.up = up
        self.label = str(params.get("text", "")).upper()[:12]
        n = 14
        v = 0.78 if not up else 0.22
        self.candles = []
        for i in range(n):
            frac = i / (n - 1)
            target = 0.18 + 0.64 * frac if not up else 0.82 - 0.64 * frac
            o = target + rng.uniform(-0.04, 0.05)
            c = o + (0.06 if not up else -0.06) * rng.uniform(0.5, 1.4)
            self.candles.append((o, c, min(o, c) - rng.uniform(0.01, 0.05), max(o, c) + rng.uniform(0.01, 0.05)))

    def render(self, frame_np: np.ndarray, t: float) -> np.ndarray:
        env = min(1.0, t / 0.3, max(0.0, (self.dur - t) / 0.4))
        px0, py0, px1, py1 = 330, 70, W - 330, TOP_H - 60
        ov = Image.new("RGBA", (W, TOP_H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        d.rounded_rectangle([px0, py0, px1, py1], 22, fill=(6, 10, 22, int(205 * env)),
                            outline=(250, 204, 40, int(255 * env)), width=4)
        col = (230, 38, 52) if not self.up else (40, 205, 95)
        reveal = min(1.0, t / (self.dur * 0.6))
        n = len(self.candles)
        cw = (px1 - px0 - 100) / n
        pts = []
        for i, (o, c, lo, hi) in enumerate(self.candles):
            if i / n > reveal:
                break
            x = px0 + 50 + i * cw + cw / 2
            Y = lambda f: py0 + 40 + (py1 - py0 - 80) * f
            d.line([(x, Y(lo)), (x, Y(hi))], fill=col + (int(255 * env),), width=4)
            d.rectangle([x - cw * 0.3, Y(min(o, c)), x + cw * 0.3, Y(max(o, c))], fill=col + (int(255 * env),),
                        outline=(8, 8, 12, int(255 * env)), width=3)
            pts.append((x, Y((o + c) / 2)))
        if len(pts) >= 2:
            d.line(pts, fill=(255, 255, 255, int(235 * env)), width=7, joint="curve")
            x, y = pts[-1]
            dy = 38 if not self.up else -38
            d.polygon([(x - 34, y - dy * 0.1), (x + 34, y - dy * 0.1), (x, y + dy * 1.4)],
                      fill=col + (int(255 * env),), outline=(8, 8, 12, int(255 * env)))
        if self.label and reveal > 0.5:
            f = font("impact", 120)
            d.text((px0 + 56, py0 + 30), self.label, font=f, fill=col + (int(255 * env),),
                   stroke_width=9, stroke_fill=(8, 8, 12, int(255 * env)))
        base = Image.fromarray(frame_np, "RGB").convert("RGBA")
        base.alpha_composite(ov, (0, 0))
        return np.array(base.convert("RGB"), dtype=np.uint8)


# --------------------------------------------------------------------------------------
# Speech balloon
# --------------------------------------------------------------------------------------
class BalloonPop:
    dur = 3.2

    def __init__(self, params: dict, seed: int):
        self.text = str(params.get("text", "")).upper()[:44]
        self.speaker = str(params.get("speaker", "elena")).lower()
        f = font("arialblack", 66)
        words, lines, cur = self.text.split(), [], ""
        for w in words:
            tst = (cur + " " + w).strip()
            if f.getlength(tst) > 640 and cur:
                lines.append(cur)
                cur = w
            else:
                cur = tst
        if cur:
            lines.append(cur)
        tw = max([f.getlength(l) for l in lines] + [120])
        bw, bh = int(tw + 110), int(len(lines) * 80 + 90)
        img = Image.new("RGBA", (bw + 40, bh + 110), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        # tail first (toward the speaking host's console below)
        tx = 120 if self.speaker == "marcus" else bw - 100
        d.polygon([(tx - 30, bh - 20), (tx + 40, bh - 20), (tx + (10 if self.speaker == "marcus" else 30), bh + 90)],
                  fill=(8, 8, 12, 255))
        d.polygon([(tx - 20, bh - 20), (tx + 30, bh - 20), (tx + (8 if self.speaker == "marcus" else 24), bh + 70)],
                  fill=(255, 255, 255, 255))
        d.ellipse([14, 14, bw + 18, bh + 18], fill=(8, 8, 12, 255))
        d.ellipse([22, 22, bw + 10, bh + 10], fill=(255, 255, 255, 255))
        y = 40 + (bh - 80 - len(lines) * 80) / 2
        for l in lines:
            d.text((20 + (bw - f.getlength(l)) / 2, y), l, font=f, fill=(12, 12, 20, 255))
            y += 80
        self.img = img

    def render(self, frame_np: np.ndarray, t: float) -> np.ndarray:
        pop = ease_out_back(t / 0.3)
        fade = 1.0 if t < self.dur - 0.35 else max(0.0, (self.dur - t) / 0.35)
        sc = max(0.05, pop)
        spr = self.img.resize((max(8, int(self.img.width * sc)), max(8, int(self.img.height * sc))), Image.Resampling.BILINEAR)
        spr = spr.rotate(-3 if self.speaker == "elena" else 3, resample=Image.Resampling.BILINEAR, expand=True)
        base = Image.fromarray(frame_np, "RGB").convert("RGBA")
        cx = int(W * (0.30 if self.speaker == "marcus" else 0.70))
        cy = TOP_H - self.img.height // 2 - 4
        _paste_center(base, spr, cx, cy, fade)
        return np.array(base.convert("RGB"), dtype=np.uint8)



# --------------------------------------------------------------------------------------
# MYTH vs DRAGON  (a myth about comics is openly destroyed, then the how & why is explained)
# --------------------------------------------------------------------------------------
LIB = Path(__file__).resolve().parent / "fourth_wall_library"


def _load_sprite(name: str, target_h: int) -> Image.Image:
    im = Image.open(LIB / name).convert("RGBA")
    sc = target_h / im.height
    return im.resize((max(8, int(im.width * sc)), target_h), Image.Resampling.LANCZOS)


class MythVsDragon:
    dur = 6.4

    def __init__(self, params: dict, seed: int):
        self.knight = _load_sprite("knight_keyed.png", 330)
        self.charred = _load_sprite("knight_charred_keyed.png", 330)
        self.dragon = _load_sprite("dragon_keyed.png", 600)
        self.rng = random.Random(seed)
        self.floor = TOP_H - 8
        self.kx, self.dx = 400, 1400
        self.mouth = (self.dx - self.dragon.width * 0.40, self.floor - 600 * 0.80)
        self.parts = []
        for i in range(150):
            self.parts.append(dict(b=1.75 + self.rng.uniform(0, 1.35), sp=self.rng.uniform(850, 1250),
                                   sy=self.rng.uniform(-0.16, 0.16), sz=self.rng.uniform(26, 62),
                                   wob=self.rng.uniform(0, 6.28)))
        self.smoke = [dict(b=3.5 + self.rng.uniform(0, 1.6), x=self.rng.uniform(-60, 60),
                           sz=self.rng.uniform(26, 56)) for _ in range(14)]

    def _fire(self, ov: Image.Image, t: float):
        d = ImageDraw.Draw(ov)
        mx, my = self.mouth
        tx, ty = self.kx + 30, self.floor - 150
        for pt in self.parts:
            age = t - pt["b"]
            if age < 0 or age > 1.1:
                continue
            dist = pt["sp"] * age
            total = math.hypot(mx - tx, my - ty)
            u = min(1.0, dist / total)
            x = mx + (tx - mx) * u - (dist - total) * 0.55 * (dist > total) + math.sin(age * 14 + pt["wob"]) * 14
            y = my + (ty - my) * u + pt["sy"] * dist * 0.7 + math.cos(age * 11 + pt["wob"]) * 10
            r = pt["sz"] * (0.5 + age * 1.5)
            a = max(0.0, 1.0 - age / 1.1)
            col = (255, 250, 200) if age < 0.18 else ((255, 190, 40) if age < 0.45 else ((255, 90, 20) if age < 0.8 else (180, 30, 10)))
            d.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=col + (int(235 * a),))

    def render(self, frame_np: np.ndarray, t: float) -> np.ndarray:
        base = Image.fromarray(frame_np, "RGB").convert("RGBA")
        out_u = max(0.0, (t - (self.dur - 0.6)) / 0.6)
        in_u = ease_out_back(min(1.0, t / 0.7))
        kx = int(-260 + (self.kx + 260) * in_u + out_u * -700)
        dxp = int(W + 420 - (W + 420 - self.dx) * in_u + out_u * 700)
        # dragon rears back, then lunges as it breathes
        rear = 0.0
        if 0.8 <= t < 1.7:
            rear = (t - 0.8) / 0.9
        elif 1.7 <= t < 3.4:
            rear = 1.0 - 0.25 * math.sin((t - 1.7) / 1.7 * math.pi)
        elif t >= 3.4:
            rear = max(0.0, 1.0 - (t - 3.4) / 0.8)
        dr = self.dragon.rotate(-9 * rear, resample=Image.Resampling.BILINEAR, expand=True)
        dscale = 1.0 + 0.10 * rear
        dr = dr.resize((int(dr.width * dscale), int(dr.height * dscale)), Image.Resampling.BILINEAR)
        base.paste(dr, (dxp - dr.width // 2, self.floor - dr.height + int(20 * rear)), dr)
        # knight: trembles under his puny shield, then gets cooked
        spr = self.knight
        shake = 0
        if 1.0 <= t < 2.6:
            shake = int(5 * math.sin(t * 60))
        hit = 2.45
        if t >= 3.3:
            spr = self.charred
            shake = int(2 * math.sin(t * 25)) if t < 5.2 else 0
        ky = self.floor - spr.height
        if t < 0.9:
            ky -= int(10 * abs(math.sin(t * 14)))
        if hit <= t < 3.3:
            pass  # hidden behind the flames
        else:
            base.paste(spr, (kx - spr.width // 2 + shake, ky), spr)
        # flames
        if 1.7 <= t < 3.9:
            ov = Image.new("RGBA", (W, TOP_H), (0, 0, 0, 0))
            self._fire(ov, t)
            ov = ov.filter(ImageFilter.GaussianBlur(3))
            base.alpha_composite(ov, (0, 0))
            if hit <= t < 3.3:
                # knight silhouette glowing white-hot inside the fire
                sil = Image.new("RGBA", self.knight.size, (255, 240, 200, 0))
                sil.putalpha(self.knight.split()[3].point(lambda v: int(v * 0.9)))
                base.paste(sil, (kx - sil.width // 2, ky), sil)
                ov2 = Image.new("RGBA", (W, TOP_H), (0, 0, 0, 0))
                self._fire(ov2, t + 0.12)
                base.alpha_composite(ov2.filter(ImageFilter.GaussianBlur(3)), (0, 0))
        # smoke puffs from the crispy knight
        if t >= 3.5:
            d = ImageDraw.Draw(base, "RGBA")
            for sm in self.smoke:
                age = t - sm["b"]
                if 0 <= age < 2.0:
                    r = sm["sz"] * (0.6 + age)
                    x = kx + sm["x"] + 12 * math.sin(age * 4)
                    y = self.floor - 250 - age * 120
                    d.ellipse([x - r, y - r, x + r, y + r], fill=(70, 70, 76, int(150 * (1 - age / 2.0))))
        frame = np.array(base.convert("RGB"), dtype=np.uint8)
        if 1.7 <= t < 3.3:  # screen rumble
            frame = np.roll(frame, int(round(math.sin(t * 90) * 5)), axis=0)
        return frame

# --------------------------------------------------------------------------------------
CATALOG = {
    "number_swarm":   "params: style (mixed|fat_red|fat_green|fat_gold|skinny_black|skinny_white|sexy_script|sexy_gold), direction (rise|fall|burst), values (optional list of numbers literally spoken). Use whenever hosts talk about numbers, odds, percentages, money, data.",
    "greek_swarm":    "params: letters (list from delta,beta,theta,sigma,alpha,gamma,lambda,rho,phi,omega,pi,mu,vega,epsilon), direction. Use when the quant talks Greek letters, models, sigma, standard deviation, volatility, risk math.",
    "matrix_rain":    "no params. Use when someone says matrix, code, algorithm, simulation, 'seeing the math'.",
    "speed_whoosh":   "params: direction (left|right). Use for speed, rush, 'fast', acceleration, zooming topics; pair with a SWOOSH!/ZOOM! splat.",
    "halftone_flash": "params: color (crimson|gold|cerulean|magenta). Use for big reveals / shock / explosions; pair with BOOM!/KABOOM!.",
    "ticker_crash":   "params: text (optional short number/phrase literally spoken). Use for collapse, destroyed, crash, losses, survival odds dropping.",
    "ticker_moon":    "params: text (optional). Use for soaring, valuations rocketing, record-breaking sales.",
    "myth_vs_dragon": "no params. USE ONLY when the hosts openly DESTROY a myth/misconception about comics and explain how and why (a cartoon knight labelled MYTH is torched by a dragon). Fire at the moment the debunking begins.",
    "balloon_pop":    "params: speaker (marcus|elena), text (<=44 chars, a short phrase the host LITERALLY says at that moment). Use for a punchline or a quotable line.",
}
DURATIONS = {"number_swarm": 3.4, "greek_swarm": 3.4, "matrix_rain": 4.2, "speed_whoosh": 1.1,
             "halftone_flash": 1.2, "ticker_crash": 3.2, "ticker_moon": 3.2, "balloon_pop": 3.2, "myth_vs_dragon": 6.4}


# ---- cartoon skits (sprite-based) : only those whose sprites exist on disk are offered ----
def _register_skits():
    try:
        import fourth_wall_skits as fsk
    except Exception as e:  # pragma: no cover
        print(f"[FWA] skits unavailable: {e}")
        return {}
    avail = {}
    for nm, (_, sprites, _) in fsk.SKITS.items():
        if all((fsk.SKIT_DIR / nm / f"{sp}.png").exists() for sp in sprites):
            avail[nm] = fsk
            CATALOG[nm] = fsk.SKIT_CATALOG[nm]
            DURATIONS[nm] = fsk.SKIT_DURATIONS[nm]
    return avail


SKITS_AVAILABLE = _register_skits()


def make(name: str, params: dict | None = None, seed: int = 1):
    params = params or {}
    if name in SKITS_AVAILABLE:
        return SKITS_AVAILABLE[name].make_skit(name, params, seed)
    if name == "number_swarm":
        return make_number_swarm(params, seed)
    if name == "greek_swarm":
        return make_greek_swarm(params, seed)
    if name == "matrix_rain":
        return MatrixRain(params, seed)
    if name == "speed_whoosh":
        return SpeedWhoosh(params, seed)
    if name == "halftone_flash":
        return HalftoneFlash(params, seed)
    if name == "ticker_crash":
        return Ticker(params, seed, up=False)
    if name == "ticker_moon":
        return Ticker(params, seed, up=True)
    if name == "balloon_pop":
        return BalloonPop(params, seed)
    if name == "myth_vs_dragon":
        return MythVsDragon(params, seed)
    raise KeyError(name)


if __name__ == "__main__":
    # contact sheet: render the mid-frame of every animation over a navy stage
    out = Path(__file__).resolve().parent / "fourth_wall_library" / "animations_contact_sheet.jpg"
    tests = [("number_swarm", {"style": "mixed"}, 1.9), ("greek_swarm", {}, 1.9), ("matrix_rain", {}, 2.2),
             ("speed_whoosh", {}, 0.55), ("halftone_flash", {}, 0.5), ("ticker_crash", {"text": "-98%"}, 2.4),
             ("ticker_moon", {"text": "10X"}, 2.4), ("balloon_pop", {"speaker": "elena", "text": "Wall Street!"}, 1.2)]
    tiles = []
    for nm, pr, t in tests:
        bg = np.zeros((TOP_H, W, 3), np.uint8)
        bg[:] = (11, 20, 40)
        fr = make(nm, pr, 7).render(bg, t)
        tiles.append(Image.fromarray(fr).resize((640, 232)))
    sheet = Image.new("RGB", (1280, 232 * 4))
    for i, tl in enumerate(tiles):
        sheet.paste(tl, ((i % 2) * 640, (i // 2) * 232))
    sheet.save(out, quality=90)
    print(out)
