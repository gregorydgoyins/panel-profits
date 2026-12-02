#!/usr/bin/env python3
"""
FOURTH-WALL CARTOON SKIT LIBRARY (sprite-sheet + keyframe engine)

Each skit is a short 1960s Silver-Age cartoon gag drawn OVER the presentation stage.
Sprites come from generated green-screen sheets split into separate transparent PNGs in
fourth_wall_library/skits/<skit>/<name>.png  (see split_all_sheets()).

Public API (used by fourth_wall_animations.make):
    make_skit(name, params, seed) -> object with .dur and .render(frame_np, t)
    SKIT_CATALOG   {name: when-to-use}
"""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import build_onomatopoeia_1966_library as b66

W, H = 1920, 1080
TOP_H = 696
FLOOR = TOP_H - 6
LIB = Path(__file__).resolve().parent / "fourth_wall_library"
SKIT_DIR = LIB / "skits"
BURST_CACHE = LIB / "skits" / "_bursts"


# ------------------------------------------------------------------------------------
# helpers
# ------------------------------------------------------------------------------------
def smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def kf(pts, t):
    """pts: [(t, value), ...] smoothstep-interpolated; constant if a plain number."""
    if not isinstance(pts, (list, tuple)):
        return pts
    if t <= pts[0][0]:
        return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t <= t1:
            return v0 + (v1 - v0) * smooth((t - t0) / max(1e-6, t1 - t0))
    return pts[-1][1]


def lin(pts, t):
    if not isinstance(pts, (list, tuple)):
        return pts
    if t <= pts[0][0]:
        return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t <= t1:
            return v0 + (v1 - v0) * (t - t0) / max(1e-6, t1 - t0)
    return pts[-1][1]


def accel(pts, t, p=2.2):
    if t <= pts[0][0]:
        return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t <= t1:
            u = ((t - t0) / max(1e-6, t1 - t0)) ** p
            return v0 + (v1 - v0) * u
    return pts[-1][1]


def pop(t, t0, dur=0.3):
    u = max(0.0, min(1.0, (t - t0) / dur))
    if u <= 0:
        return 0.0
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2


# ------------------------------------------------------------------------------------
# sprite sheet splitting
# ------------------------------------------------------------------------------------
def key_green(im: Image.Image) -> Image.Image:
    arr = np.array(im.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    mx = np.maximum(r, b)
    dom = g - mx
    alpha = np.clip((92.0 - dom) / 56.0, 0.0, 1.0)
    g2 = np.where(dom > 12.0, np.minimum(g, mx + 6.0), g)
    out = np.stack([r, g2, b, alpha * 255.0], axis=2).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def split_sheet(src: Path, names: list[str], out_dir: Path) -> dict:
    import cv2
    out_dir.mkdir(parents=True, exist_ok=True)
    rgba = key_green(Image.open(src))
    a = np.array(rgba)[:, :, 3]
    mask = (a > 40).astype(np.uint8)
    dil = cv2.dilate(mask, np.ones((41, 41), np.uint8))
    n, lab, stats, cent = cv2.connectedComponentsWithStats(dil, connectivity=8)
    comps = sorted(range(1, n), key=lambda i: stats[i, cv2.CC_STAT_AREA], reverse=True)[: len(names)]
    comps = sorted(comps, key=lambda i: cent[i][0])
    res = {}
    for nm, ci in zip(names, comps):
        x, y, w, h = stats[ci, 0], stats[ci, 1], stats[ci, 2], stats[ci, 3]
        crop = rgba.crop((x, y, x + w, y + h))
        sub = (lab[y:y + h, x:x + w] == ci)
        arr = np.array(crop)
        keep = cv2.dilate(sub.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
        arr[:, :, 3] = np.where(keep, arr[:, :, 3], 0)
        im = Image.fromarray(arr, "RGBA")
        bb = im.getbbox()
        if bb:
            im = im.crop(bb)
        im.save(out_dir / f"{nm}.png")
        res[nm] = im
    return res


# ------------------------------------------------------------------------------------
# engine
# ------------------------------------------------------------------------------------
class Skit:
    def __init__(self, name: str, seed: int, dur: float):
        self.name, self.dur = name, dur
        self.rng = random.Random(seed)
        self.dir = SKIT_DIR / name
        self.actors, self.fxs, self.shakes = [], [], []
        self._cache = {}
        self._burst_cache = {}

    # --- sprites ---
    def sprite(self, nm: str, h: int) -> Image.Image:
        key = (nm, h)
        if key not in self._cache:
            im = Image.open(self.dir / f"{nm}.png").convert("RGBA")
            sc = h / im.height
            self._cache[key] = im.resize((max(4, int(im.width * sc)), h), Image.Resampling.LANCZOS)
        return self._cache[key]

    def actor(self, sprites, h, x, y, rot=0, sc=1.0, a=1.0, anchor="b", flip=False, z=0, sx=1.0):
        """sprites: name or [(t_from, name), ...] swap timeline. h: pixel height of the sprite."""
        if isinstance(sprites, str):
            sprites = [(0.0, sprites)]
        self.actors.append(dict(sprites=sprites, h=h, x=x, y=y, rot=rot, sc=sc, a=a, anchor=anchor,
                                flip=flip, z=z, sx=sx))

    def fx(self, fn, z=5):
        self.fxs.append((z, fn))

    def shake(self, t0, t1, amp):
        self.shakes.append((t0, t1, amp))

    # --- standard effects ---
    def burst(self, t0, word, cx, cy, dur=1.15, scale=0.85, color="gold"):
        if word not in self._burst_cache:
            BURST_CACHE.mkdir(parents=True, exist_ok=True)
            self._burst_cache[word] = b66.load_or_render_batman66_splat(
                word, "", color, BURST_CACHE / f"{b66.slug_for_word(word)}.png")

        def f(t, base):
            dt = t - t0
            if not (0 <= dt <= dur):
                return
            if dt < 0.16:
                sc = 0.2 + 1.0 * math.sin(dt / 0.16 * math.pi * 0.5 * 1.25)
                al = 1.0
            elif dt < dur - 0.3:
                sc = 1.0 + 0.04 * math.sin(dt * 9)
                al = 1.0
            else:
                u = (dt - (dur - 0.3)) / 0.3
                sc, al = 1.0 + 0.25 * u, 1 - u
            spr = self._burst_cache[word]
            spr = spr.resize((max(8, int(spr.width * scale * sc)), max(8, int(spr.height * scale * sc))), Image.Resampling.BILINEAR)
            spr = spr.rotate(-3 + 6 * math.sin(dt * 7), resample=Image.Resampling.BILINEAR, expand=True)
            if al < 0.99:
                a_ = np.array(spr)
                a_[:, :, 3] = (a_[:, :, 3] * al).astype(np.uint8)
                spr = Image.fromarray(a_, "RGBA")
            base.paste(spr, (int(cx - spr.width / 2), int(cy - spr.height / 2)), spr)
        self.fx(f, z=9)
        self.shake(t0, t0 + 0.22, 9)

    def coins(self, t0, x, y, n=30):
        items = [dict(vx=self.rng.uniform(-420, 420), vy=self.rng.uniform(-900, -350), r=self.rng.uniform(14, 24),
                      rot=self.rng.uniform(0, 6)) for _ in range(n)]

        def f(t, base):
            dt = t - t0
            if not (0 <= dt <= 2.2):
                return
            d = ImageDraw.Draw(base, "RGBA")
            for c in items:
                cx = x + c["vx"] * dt
                cy = y + c["vy"] * dt + 1500 * dt * dt * 0.5
                if cy > FLOOR:
                    cy = FLOOR - abs(math.sin(dt * 6 + c["rot"])) * 20
                r = c["r"]
                sq = abs(math.cos(dt * 9 + c["rot"]))
                d.ellipse([cx - r * sq - 2, cy - r - 2, cx + r * sq + 2, cy + r + 2], fill=(10, 10, 14, 255))
                d.ellipse([cx - r * sq, cy - r, cx + r * sq, cy + r], fill=(250, 204, 40, 255))
        self.fx(f, z=8)

    def dust(self, t0, x, y, n=10, color=(210, 200, 185)):
        items = [dict(vx=self.rng.uniform(-380, 380), vy=self.rng.uniform(-170, -20), r=self.rng.uniform(22, 48)) for _ in range(n)]

        def f(t, base):
            dt = t - t0
            if not (0 <= dt <= 1.0):
                return
            d = ImageDraw.Draw(base, "RGBA")
            for p in items:
                r = p["r"] * (0.6 + dt * 1.2)
                al = int(190 * (1 - dt))
                d.ellipse([x + p["vx"] * dt - r, y + p["vy"] * dt - r, x + p["vx"] * dt + r, y + p["vy"] * dt + r],
                          fill=color + (al,))
        self.fx(f, z=3)

    def smoke(self, t0, x, y, n=10, life=2.2):
        items = [dict(dx=self.rng.uniform(-70, 70), b=self.rng.uniform(0, 0.8), r=self.rng.uniform(26, 56)) for _ in range(n)]

        def f(t, base):
            d = ImageDraw.Draw(base, "RGBA")
            for p in items:
                age = t - t0 - p["b"]
                if 0 <= age < life:
                    r = p["r"] * (0.6 + age * 0.9)
                    d.ellipse([x + p["dx"] + 14 * math.sin(age * 3) - r, y - age * 130 - r,
                               x + p["dx"] + 14 * math.sin(age * 3) + r, y - age * 130 + r],
                              fill=(64, 64, 72, int(150 * (1 - age / life))))
        self.fx(f, z=7)

    def stars(self, t0, t1, x, y, rad=70):
        def f(t, base):
            if not (t0 <= t <= t1):
                return
            d = ImageDraw.Draw(base, "RGBA")
            for i in range(4):
                a = (t - t0) * 6 + i * math.tau / 4
                sx, sy = x + math.cos(a) * rad, y + math.sin(a) * rad * 0.35
                s = 16
                d.polygon([(sx, sy - s), (sx + 5, sy - 5), (sx + s, sy), (sx + 5, sy + 5), (sx, sy + s), (sx - 5, sy + 5),
                           (sx - s, sy), (sx - 5, sy - 5)], fill=(250, 220, 40, 255), outline=(10, 10, 14, 255))
        self.fx(f, z=8)

    def fire(self, t0, t1, src, dst_fn, n=120, size=48, up=False):
        parts = [dict(b=t0 + self.rng.uniform(0, t1 - t0), sp=self.rng.uniform(700, 1100), sy=self.rng.uniform(-0.16, 0.16),
                      sz=self.rng.uniform(size * 0.55, size * 1.2), w=self.rng.uniform(0, 6.28)) for _ in range(n)]

        def f(t, base):
            ov = Image.new("RGBA", base.size, (0, 0, 0, 0))
            d = ImageDraw.Draw(ov)
            sx, sy = src(t) if callable(src) else src
            dx, dy = dst_fn(t) if callable(dst_fn) else dst_fn
            ang = math.atan2(dy - sy, dx - sx)
            for p in parts:
                age = t - p["b"]
                if age < 0 or age > 1.0:
                    continue
                dist = p["sp"] * age
                x = sx + math.cos(ang) * dist - math.sin(ang) * p["sy"] * dist * 0.7 + math.sin(age * 13 + p["w"]) * 10
                y = sy + math.sin(ang) * dist + math.cos(ang) * p["sy"] * dist * 0.7 + math.cos(age * 11 + p["w"]) * 8
                r = p["sz"] * (0.5 + age * 1.4)
                al = max(0.0, 1.0 - age)
                col = (255, 250, 210) if age < 0.16 else ((255, 190, 40) if age < 0.42 else ((255, 90, 20) if age < 0.75 else (170, 30, 10)))
                d.ellipse([x - r, y - r * 0.85, x + r, y + r * 0.85], fill=col + (int(235 * al),))
            ov = ov.filter(ImageFilter.GaussianBlur(3))
            base.alpha_composite(ov)
        self.fx(f, z=6)

    def fireball(self, t0, x, y, rmax=330):
        parts = [dict(a=self.rng.uniform(0, math.tau), s=self.rng.uniform(0.3, 1.0), r=self.rng.uniform(0.4, 1.0)) for _ in range(70)]

        def f(t, base):
            dt = t - t0
            if not (0 <= dt <= 1.4):
                return
            ov = Image.new("RGBA", base.size, (0, 0, 0, 0))
            d = ImageDraw.Draw(ov)
            u = min(1.0, dt / 0.5)
            for p in parts:
                rr = rmax * p["s"] * u
                px, py = x + math.cos(p["a"]) * rr * 0.9, y + math.sin(p["a"]) * rr * 0.6 - dt * 40
                r = rmax * 0.28 * p["r"] * (0.6 + u)
                age = dt / 1.4
                col = (255, 245, 200) if age < 0.2 else ((255, 170, 30) if age < 0.5 else (230, 70, 20))
                d.ellipse([px - r, py - r, px + r, py + r], fill=col + (int(235 * (1 - age)),))
            base.alpha_composite(ov.filter(ImageFilter.GaussianBlur(4)))
        self.fx(f, z=6)
        self.shake(t0, t0 + 0.6, 14)

    def sparkle(self, t0, x, y, dur=0.9):
        def f(t, base):
            dt = t - t0
            if not (0 <= dt <= dur):
                return
            u = dt / dur
            s = 130 * math.sin(u * math.pi)
            d = ImageDraw.Draw(base, "RGBA")
            d.polygon([(x, y - s), (x + s * 0.16, y - s * 0.16), (x + s, y), (x + s * 0.16, y + s * 0.16), (x, y + s),
                       (x - s * 0.16, y + s * 0.16), (x - s, y), (x - s * 0.16, y - s * 0.16)], fill=(255, 255, 255, 255))
        self.fx(f, z=9)

    def ring(self, t0, x, y, rmax=520, dur=0.6, color=(255, 255, 255)):
        def f(t, base):
            dt = t - t0
            if not (0 <= dt <= dur):
                return
            u = dt / dur
            r = rmax * u
            d = ImageDraw.Draw(base, "RGBA")
            d.ellipse([x - r, y - r * 0.5, x + r, y + r * 0.5], outline=color + (int(255 * (1 - u)),), width=int(16 * (1 - u)) + 2)
        self.fx(f, z=4)

    def paper_flakes(self, t0, x, y, n=40):
        items = [dict(vx=self.rng.uniform(-330, 330), vy=self.rng.uniform(-420, -60), s=self.rng.uniform(8, 20),
                      col=self.rng.choice([(222, 196, 120), (190, 150, 80), (240, 220, 160)])) for _ in range(n)]

        def f(t, base):
            dt = t - t0
            if not (0 <= dt <= 2.4):
                return
            d = ImageDraw.Draw(base, "RGBA")
            for p in items:
                px = x + p["vx"] * dt + 30 * math.sin(dt * 4 + p["s"])
                py = y + p["vy"] * dt + 230 * dt * dt
                al = int(255 * max(0, 1 - dt / 2.4))
                d.rectangle([px, py, px + p["s"], py + p["s"] * 0.7], fill=p["col"] + (al,), outline=(10, 10, 14, al))
        self.fx(f, z=7)

    def wire(self, t0, t1, p0, p1):
        def f(t, base):
            if t < t0:
                return
            u = min(1.0, (t - t0) / max(1e-6, t1 - t0))
            d = ImageDraw.Draw(base, "RGBA")
            ex, ey = p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u
            d.line([p0, (ex, ey)], fill=(10, 10, 14, 255), width=11)
            d.line([p0, (ex, ey)], fill=(120, 80, 40, 255), width=6)
        self.fx(f, z=1)

    # --- render ---
    def _pick(self, a, t):
        nm = a["sprites"][0][1]
        for tf, n in a["sprites"]:
            if t >= tf:
                nm = n
        return nm

    def render(self, frame_np, t):
        base = Image.fromarray(frame_np, "RGB").convert("RGBA")
        layers = [(a["z"], 0, a) for a in self.actors] + [(z, 1, fn) for z, fn in self.fxs]
        for z, kind, obj in sorted(layers, key=lambda q: q[0]):
            if kind == 1:
                obj(t, base)
                continue
            a = obj
            al = kf(a["a"], t)
            if al <= 0.01:
                continue
            nm = self._pick(a, t)
            sc = kf(a["sc"], t)
            spr = self.sprite(nm, a["h"])
            if sc <= 0.02:
                continue
            if a["flip"]:
                spr = spr.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            sxx = kf(a["sx"], t)
            if abs(sc - 1.0) > 0.01 or abs(sxx - 1.0) > 0.01:
                spr = spr.resize((max(4, int(spr.width * sc * sxx)), max(4, int(spr.height * sc))), Image.Resampling.BILINEAR)
            rot = kf(a["rot"], t)
            x, y = kf(a["x"], t), kf(a["y"], t)
            if abs(rot) > 0.2:
                spr = spr.rotate(rot, resample=Image.Resampling.BILINEAR, expand=True)
            if al < 0.99:
                arr = np.array(spr)
                arr[:, :, 3] = (arr[:, :, 3] * al).astype(np.uint8)
                spr = Image.fromarray(arr, "RGBA")
            if a["anchor"] == "b":
                pos = (int(x - spr.width / 2), int(y - spr.height))
            else:
                pos = (int(x - spr.width / 2), int(y - spr.height / 2))
            base.paste(spr, pos, spr)
        out = np.array(base.convert("RGB"), dtype=np.uint8)
        for t0, t1, amp in self.shakes:
            if t0 <= t <= t1:
                out = np.roll(np.roll(out, int(round(math.sin(t * 120) * amp)), axis=1),
                              int(round(math.cos(t * 140) * amp * 0.7)), axis=0)
        return out


# ------------------------------------------------------------------------------------
# THE SKITS
# ------------------------------------------------------------------------------------
def skit_bull_vs_bear(seed):
    S = Skit("bull_vs_bear", seed, 4.4)
    bob = lambda t: 0
    S.actor("bull", 400, [(0.0, -420), (1.55, 790), (1.6, 790), (2.35, 470), (3.4, 470), (4.1, -500)],
            [(0, FLOOR), (1.4, FLOOR), (1.6, FLOOR - 40), (2.4, FLOOR)], rot=[(1.5, 0), (1.62, -9), (2.4, -9), (3.4, 0)])
    S.actor("bear", 400, [(0.0, 2350), (1.55, 1130), (1.6, 1130), (2.35, 1450), (3.4, 1450), (4.1, 2400)],
            [(0, FLOOR), (1.4, FLOOR), (1.6, FLOOR - 40), (2.4, FLOOR)], rot=[(1.5, 0), (1.62, 9), (2.4, 9), (3.4, 0)])
    S.burst(1.58, "WHAM!", 960, 270, dur=1.2, scale=1.0)
    S.dust(1.58, 960, FLOOR - 20, n=14)
    S.stars(1.7, 3.3, 520, FLOOR - 400)
    S.stars(1.7, 3.3, 1400, FLOOR - 400)
    return S


def skit_rocket_moon(seed):
    S = Skit("rocket_moon", seed, 4.6)
    S.actor("astronaut", 330, 500, [(0.0, FLOOR + 400), (0.4, FLOOR), (3.9, FLOOR), (4.4, FLOOR + 400)],
            rot=[(0.4, 0), (0.7, 8), (1.0, -8), (1.3, 8), (1.6, -8), (1.9, 0)])
    S.actor("rocket", 560, 1150, [(0.0, FLOOR + 40), (0.8, FLOOR + 40), (3.3, -900)], anchor="b")
    S.fire(0.7, 3.4, lambda t: (1150, accel([(0.8, FLOOR + 40), (3.3, -900)], t, 2.0) - 30),
           lambda t: (1150, accel([(0.8, FLOOR + 40), (3.3, -900)], t, 2.0) + 600), size=52)
    S.burst(1.0, "ZOOM!", 1500, 330, dur=1.2, scale=0.9, color="cerulean")
    S.shake(0.8, 2.6, 6)
    return S


def skit_piggy_smash(seed):
    S = Skit("piggy_smash", seed, 4.6)
    S.actor("piggy", 300, 960, FLOOR, sc=[(0.0, 0.01), (0.4, 1.0), (1.55, 1.0), (1.56, 0.0)])
    S.actor("mallet", 520, [(0.0, 1560), (0.7, 1560), (1.5, 1010), (3.2, 1010), (3.9, 1700)],
            [(0.0, 20), (0.7, 20), (1.5, 470), (3.2, 470), (3.9, -300)], rot=[(0.0, 35), (0.7, 70), (1.3, 85), (1.5, -12), (3.2, -12)],
            anchor="c", z=4)
    S.burst(1.52, "SMASH!", 960, 300, dur=1.2, scale=0.95)
    S.coins(1.55, 960, FLOOR - 160, n=34)
    S.dust(1.55, 960, FLOOR - 10, n=12)
    return S


def skit_anvil_drop(seed):
    S = Skit("anvil_drop", seed, 4.8)
    S.actor([(0.0, "dealer"), (1.95, "pancake")], [(0.0, 400), (1.95, 400)], 960, FLOOR, sc=[(0.0, 0.01), (0.4, 1.0)]) \
        if False else None
    S.actor("dealer", 400, 960, FLOOR, sc=[(0.0, 0.01), (0.4, 1.0), (1.93, 1.0), (1.94, 0.0)])
    S.actor("pancake", 120, 960, FLOOR, sc=[(0.0, 0.0), (1.93, 0.0), (1.95, 1.0)], sx=[(1.95, 1.0)], a=[(0.0, 1), (4.0, 1), (4.7, 0)])
    S.actor("anvil", 340, 960, [(0.0, -400), (1.3, -400), (1.9, FLOOR - 40), (3.3, FLOOR - 40), (4.0, -500)], z=3)
    S.burst(1.92, "SPLAT!", 960, 250, dur=1.2, scale=1.0)
    S.dust(1.92, 960, FLOOR - 10, n=14)
    S.stars(2.3, 4.0, 960, FLOOR - 200, rad=110)
    return S


def skit_banana_slip(seed):
    S = Skit("banana_slip", seed, 4.6)
    S.actor("peel", 70, 930, FLOOR, sc=[(0.0, 0.01), (0.4, 1.0), (1.75, 1.0), (1.76, 0.0)])
    S.actor("walk", 430, [(0.0, -250), (1.6, 900)], FLOOR + 0, sc=[(0.0, 1.0), (1.6, 1.0), (1.61, 0.0)])
    S.actor("slip", 430, [(1.6, 900), (2.9, 1420)],
            [(1.6, FLOOR - 40), (2.15, FLOOR - 420), (2.9, FLOOR - 40)], rot=[(1.6, 0), (2.15, -180), (2.9, -350), (3.0, 0)],
            sc=[(0.0, 0.0), (1.6, 0.0), (1.61, 1.0)], a=[(0, 1), (3.9, 1), (4.5, 0)], anchor="b")
    S.burst(1.65, "BOING!", 1000, 260, dur=0.9, scale=0.8, color="gold")
    S.burst(2.9, "ZLONK!", 1420, 300, dur=1.2, scale=0.95)
    S.dust(2.9, 1420, FLOOR - 10, n=12)
    S.stars(3.0, 4.2, 1420, FLOOR - 260)
    return S


def skit_grim_reaper(seed):
    S = Skit("grim_reaper", seed, 5.6)
    xs = [520, 700, 880, 1060, 1240, 1420]
    survivor = 3
    for i, x in enumerate(xs):
        gone = 1.9 + (len(xs) - 1 - i) * 0.0 + (1500 - x) / 1000 * 1.5
        if i == survivor:
            S.actor("comic", 210, x, [(0, FLOOR), (3.2, FLOOR), (3.4, FLOOR - 70), (3.6, FLOOR), (3.8, FLOOR - 70), (4.0, FLOOR)],
                    sc=[(0.0, 0.01), (0.2 + i * 0.12, 1.0)], rot=[(3.2, 0), (3.4, 10), (3.6, -10), (3.8, 10), (4.0, 0)])
        else:
            S.actor("comic", 210, x, FLOOR, sc=[(0.0, 0.01), (0.2 + i * 0.12, 1.0), (gone, 1.0), (gone + 0.01, 0.0)])
            S.actor("tomb", 160, x, FLOOR, sc=[(0.0, 0.0), (gone, 0.0), (gone + 0.01, 0.01), (gone + 0.35, 1.0)])
            S.dust(gone, x, FLOOR - 80, n=5, color=(120, 120, 130))
    S.actor("reaper", 520, [(0.0, 2400), (1.0, 2400), (1.7, 1560), (3.2, 380), (4.4, -400)], FLOOR + 10, flip=True,
            rot=[(1.7, 0), (2.0, -6), (2.4, 6), (2.8, -6), (3.2, 0)], z=4)
    S.burst(2.2, "SWISH!", 1000, 250, dur=1.0, scale=0.75, color="cerulean")
    return S


def skit_magnifier_sleuth(seed):
    S = Skit("magnifier_sleuth", seed, 5.0)
    S.actor("detective", 430, [(0.0, -300), (1.0, 480), (1.3, 480), (3.2, 1300), (4.3, 2300)], FLOOR + 6,
            rot=[(1.3, 6), (3.2, 6)])
    S.actor("glass", 430, [(0.0, 3000), (1.0, 3000), (1.3, 700), (3.2, 1520), (3.5, 1520), (4.3, 2500)],
            [(0.0, 300), (1.3, 380), (2.2, 330), (3.2, 350)], rot=[(1.3, 15), (2.2, 5), (3.2, 15)],
            sc=[(1.3, 1.0), (3.2, 1.4), (3.5, 1.4)], anchor="c", z=4)
    S.sparkle(3.45, 1480, 300, dur=0.8)
    S.burst(3.5, "ZOWIE!", 1180, 250, dur=1.2, scale=0.9)
    return S


def skit_lightbulb_idea(seed):
    S = Skit("lightbulb_idea", seed, 4.0)
    S.actor("professor", 480, 760, [(0.0, FLOOR), (0.9, FLOOR), (1.05, FLOOR - 40), (1.3, FLOOR), (3.5, FLOOR)],
            sc=[(0.0, 0.01), (0.4, 1.0)], a=[(0, 1), (3.4, 1), (4.0, 0)])
    S.actor("bulb", 230, 790, [(0.0, 260), (0.9, 260), (1.5, 190)], anchor="c", sc=[(0.0, 0.0), (0.95, 0.01), (1.35, 1.0)],
            a=[(0, 1), (3.4, 1), (4.0, 0)], z=4)

    def glow(t, base):
        if not (1.0 <= t <= 3.6):
            return
        ov = Image.new("RGBA", base.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        r = 190 + 14 * math.sin(t * 14)
        for k in range(5):
            rr = r * (1 - k * 0.17)
            d.ellipse([790 - rr, 195 - rr, 790 + rr, 195 + rr], fill=(255, 235, 120, 34 + k * 18))
        base.alpha_composite(ov.filter(ImageFilter.GaussianBlur(6)))
    S.fx(glow, z=3)
    S.burst(1.0, "ZING!", 1130, 240, dur=1.1, scale=0.8, color="gold")
    S.sparkle(1.4, 790, 195, 0.7)
    return S


def skit_auction_gavel(seed):
    S = Skit("auction_gavel", seed, 4.0)
    S.actor("block", 120, 960, FLOOR, sc=[(0.0, 0.01), (0.3, 1.0)], a=[(0, 1), (3.3, 1), (4.0, 0)])
    S.actor("gavel", 440, [(0.0, 1500), (0.7, 1270), (1.2, 1230), (1.38, 1000), (3.0, 1000), (3.7, 1700)],
            [(0.0, 150), (0.7, 160), (1.2, 100), (1.38, 520), (3.0, 520), (3.7, -200)],
            rot=[(0.0, 25), (0.7, 45), (1.2, 70), (1.38, -8), (3.0, -8)], anchor="c", z=4)
    S.burst(1.4, "SOLD!", 960, 270, dur=1.5, scale=1.0, color="crimson")
    S.ring(1.4, 960, FLOOR - 40, 600, 0.6)
    S.dust(1.4, 960, FLOOR - 20, n=8)
    return S


def skit_tnt_plunger(seed):
    S = Skit("tnt_plunger", seed, 5.2)
    S.actor("tnt", 270, 1250, FLOOR, sc=[(0.0, 0.01), (0.4, 1.0), (1.8, 1.0), (1.81, 0.0)])
    S.actor("remains", 150, 1250, FLOOR, sc=[(0.0, 0.0), (1.8, 0.0), (1.82, 1.0)], a=[(0, 1), (4.4, 1), (5.1, 0)])
    S.actor("plunger", 250, 520, FLOOR, sc=[(0.0, 0.01), (0.4, 1.0)], a=[(0, 1), (4.4, 1), (5.1, 0)])
    S.wire(0.7, 1.2, (590, FLOOR - 30), (1190, FLOOR - 30))

    def spark(t, base):
        if not (0.4 <= t <= 1.8):
            return
        d = ImageDraw.Draw(base, "RGBA")
        for i in range(6):
            a = t * 20 + i
            d.ellipse([1255 + math.cos(a) * 22 - 6, FLOOR - 285 + math.sin(a) * 22 - 6,
                       1255 + math.cos(a) * 22 + 6, FLOOR - 285 + math.sin(a) * 22 + 6], fill=(255, 220, 60, 255))
    S.fx(spark, z=8)
    S.shake(1.0, 1.15, 4)
    S.fireball(1.8, 1250, FLOOR - 150, rmax=360)
    S.burst(1.85, "KABOOM!", 960, 250, dur=1.5, scale=1.15)
    S.smoke(2.0, 1250, FLOOR - 120, n=12, life=2.6)
    return S


def skit_boxing_glove(seed):
    S = Skit("boxing_glove", seed, 4.6)
    S.actor([(0.0, "collector"), (1.45, "dazed")], 420, [(0.0, 700), (1.45, 700), (2.7, -300)], [(0.0, FLOOR), (1.45, FLOOR), (1.8, FLOOR - 220), (2.7, FLOOR - 40)],
            sc=[(0.0, 0.01), (0.4, 1.0)], rot=[(1.45, 0), (2.7, 720)], anchor="b")
    S.actor("glove", 280, [(0.0, 2600), (1.1, 2600), (1.43, 1380), (2.3, 1380), (3.2, 2700)], FLOOR - 190, anchor="c", z=4)
    S.burst(1.45, "BIFF!", 960, 270, dur=1.2, scale=1.0, color="cerulean")
    S.burst(1.7, "POW!", 600, 330, dur=1.0, scale=0.7)
    S.stars(1.5, 2.6, 700, FLOOR - 340)
    return S


def skit_time_clock(seed):
    S = Skit("time_clock", seed, 5.2)
    shake = [(0.0, 0)] + [(0.9 + i * 0.07, (6 if i % 2 == 0 else -6)) for i in range(0, 40)] + [(3.8, 0)]
    S.actor("clock", 430, 960, FLOOR, rot=shake, sc=[(0.0, 0.01), (0.45, 1.0)], a=[(0, 1), (4.5, 1), (5.1, 0)])
    S.actor("hourglass", 300, 520, FLOOR, rot=[(0.0, 0), (0.9, 0), (1.5, 180), (2.5, 180), (3.1, 360)], sc=[(0.0, 0.01), (0.5, 1.0)],
            a=[(0, 1), (4.5, 1), (5.1, 0)], anchor="b")
    S.actor("comic", 250, 1400, FLOOR, sc=[(0.0, 0.01), (0.6, 1.0), (3.2, 1.0), (3.25, 0.0)])
    S.burst(0.95, "BRRRING!", 960, 190, dur=1.3, scale=0.8, color="crimson")
    S.paper_flakes(3.2, 1400, FLOOR - 120, n=44)
    S.dust(3.2, 1400, FLOOR - 40, n=8, color=(200, 180, 130))
    return S


SKITS = {
    "bull_vs_bear": (skit_bull_vs_bear, ["bull", "bear"], "stock-market clash, bulls vs bears, two opposing camps colliding, a market tug of war"),
    "rocket_moon": (skit_rocket_moon, ["rocket", "astronaut"], "values soaring/moonshot prices/record auctions/skyrocketing demand"),
    "piggy_smash": (skit_piggy_smash, ["piggy", "mallet"], "cashing out, breaking the bank, savings wiped, forced sellers, liquidating a collection"),
    "anvil_drop": (skit_anvil_drop, ["dealer", "anvil", "pancake"], "reality crushing hype, an overconfident dealer/collector humbled by hard numbers"),
    "banana_slip": (skit_banana_slip, ["walk", "peel", "slip"], "a confident expert/collector making an embarrassing blunder or falling for a trap"),
    "grim_reaper": (skit_grim_reaper, ["reaper", "comic", "tomb"], "survival odds, attrition, most comics being destroyed, only a few surviving (the survival curve)"),
    "magnifier_sleuth": (skit_magnifier_sleuth, ["detective", "glass"], "investigating, provenance, authentication, examining details, searching the census"),
    "lightbulb_idea": (skit_lightbulb_idea, ["professor", "bulb"], "an epiphany, a realization, an aha moment, a clever insight"),
    "auction_gavel": (skit_auction_gavel, ["gavel", "block"], "a sale closing, auction results, a record hammer price, 'sold'"),
    "tnt_plunger": (skit_tnt_plunger, ["plunger", "tnt", "remains"], "a rumor/claim being blown up, a bombshell revelation"),
    "boxing_glove": (skit_boxing_glove, ["glove", "collector", "dazed"], "an unexpected knockout fact, a hard-hitting counterpoint, someone being blindsided"),
    "time_clock": (skit_time_clock, ["clock", "hourglass", "comic"], "time passing, decades of decay, aging, wait times, long-term holding, paper crumbling over time"),
}
SKIT_CATALOG = {k: "NO params. USE WHEN: " + v[2] for k, v in SKITS.items()}
SKIT_DURATIONS = {"bull_vs_bear": 4.4, "rocket_moon": 4.6, "piggy_smash": 4.6, "anvil_drop": 4.8, "banana_slip": 4.6,
                  "grim_reaper": 5.6, "magnifier_sleuth": 5.0, "lightbulb_idea": 4.0, "auction_gavel": 4.0,
                  "tnt_plunger": 5.2, "boxing_glove": 4.6, "time_clock": 5.2}


def make_skit(name: str, params: dict, seed: int):
    fn = SKITS[name][0]
    return fn(seed)


def split_all_sheets(sheet_map: dict) -> None:
    """sheet_map: {skit_name: Path to green-screen sheet}"""
    for nm, src in sheet_map.items():
        names = SKITS[nm][1]
        res = split_sheet(Path(src), names, SKIT_DIR / nm)
        print(f"[SKIT SPLIT] {nm}: {', '.join(f'{k}={v.size}' for k, v in res.items())}", flush=True)
