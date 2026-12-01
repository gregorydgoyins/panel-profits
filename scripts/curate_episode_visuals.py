#!/usr/bin/env python3
"""Stage B: Audio-synced documentary storyboard & pertinent visual curator.

Reads the real Whisper word/segment transcript of an episode + the chapter's canonical
Book Two MathML equations (`book_builder/eqlib_*.py`) + the cumulative cross-episode
variable origin ledger, and produces `scripts/storyboards/{id}.json` where EVERY card:
  - Is timed to the exact moment Marcus Vance & Dr. Elena Rostovo discuss that topic.
  - Uses a genuinely pertinent visual (`visual_photo` of real people/places/objects fetched
    from Wikimedia Commons, `studio_candid` for Season 2 booth shots, `equation_card` with
    exact Book Two MathML + ALL-CAPS variable breakdown + prior-chapter origin/recall notes,
    or `book_plate` ONLY when the hosts actually discuss that specific comic/plate).
  - Carries a full, accurate book-grade descriptive caption underneath every image.
  - Strictly enforces Panel Profits (app) vs. Comic Book Stock Exchange (platform),
    Book One vs. Book Two titles, non-repetitive Goyins attribution, and ALL-CAPS Greek
    variable names (ETA, KAPPA, LAMBDA, etc. — never Eta or Kappa).
"""
import base64
import hashlib
import html as html_mod
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path("/Users/macuser/Documents/anti gravity panel profits")
APP_ROOT = ROOT / "panel-profits"
BOOK_BUILDER = ROOT / "book_builder"
CANON = Path("/Users/macuser/Desktop/PANEL_PROFITS_CANONICAL_LIBRARY")
PUB_ED = Path("/Users/macuser/Desktop/PANEL_PROFITS_PUBLICATION_EDITION")
TX_DIR = APP_ROOT / "scripts" / "transcripts"
SB_DIR = APP_ROOT / "scripts" / "storyboards"
CACHE_DIR = APP_ROOT / "scripts" / "media_cache"
COVERS_DIR = APP_ROOT / "public" / "covers"
SB_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

ENV = {}
for _ln in (APP_ROOT / ".env.local").read_text(encoding="utf8").splitlines():
    if "=" in _ln and not _ln.lstrip().startswith("#"):
        _k, _v = _ln.split("=", 1)
        ENV[_k.strip()] = _v.strip().strip('"').strip("'")
GEMINI_KEY = ENV.get("GEMINI_API_KEY", "")
OPENAI_KEY = ENV["OPENAI_API_KEY"]

sys.path.insert(0, str(BOOK_BUILDER))

# Cumulative Cross-Episode Variable Origin Ledger (piggybacks Prologue -> Ch. 8)
CUMULATIVE_VARIABLE_LEDGER = {
    "s1-ep01": [
        "BDAI — Barnes-Dewey Aesthetic Index (20 independent analytical lenses for The Room Test, Book One, Ch. 1)",
        "CE70 — Sovereign 70-seat blue-chip sequential art index across Nine Canonical Publishing Eras (Book One, Ch. 1)",
    ],
    "s1-ep24": [
        "CE70 — Sovereign 70-seat blue-chip sequential art index (Book One, Ch. 24)",
        "PPiX 100 — Broad 100-issue market benchmark (Book One, Ch. 24)",
    ],
    "s2-prologue": [
        "S(t), N_0, s — Surviving copies at time t, original print run N_0, annual survival rate s (Prologue, Eqs P.1–P.2)",
    ],
    "s2-ep01": [
        "S(t) — Monotonically non-increasing physical supply dS/dt <= 0 (Ch. 1, Eq 1.1; recalls Prologue Eq P.1)",
        "LAMBDA (λ) — Post-catalyst exponential valuation decay rate in ln V(t) (Ch. 1, Eq 1.5)",
        "CAR — Capital Adequacy Ratio = Tier 1 Equity / Risk-Weighted Assets (Ch. 1, Eq 1.12)",
        "k_degradation, E_a, R, T — Arrhenius paper cellulose degradation rate, activation energy, gas constant, Kelvin temperature (Ch. 1, Eq 1.14)",
    ],
    "s2-ep02": [
        "SIGMA (σ_k), r_k — Surviving-copy fraction and submission rate in census S_k = N_k * σ_k * r_k (Ch. 2, Eq 2.7; recalls Prologue S(t))",
        "Q_k, G_k, h_k — Tradable float Q_k = G_k * (1 - h_k), graded census G_k, hoard lockup fraction h_k (Ch. 2, Eq 2.10)",
        "TAU (τ_k) — Annual market turnover rate Sales / Census (Ch. 2, Eq 2.11)",
        "I_CE70(t), D(t) — CE70 Index level and chain-linked divisor D(t) (Ch. 2, Eqs 2.21, 2.23)",
    ],
    "s2-ep03": [
        "ALPHA (α_k), BETA (β_1, β_2, β_3) — Hedonic issue intercept and quadratic grade-elasticity & scarcity-penalty slopes (Ch. 3, Eq 3.6)",
        "ScarcityPenalty(k, g) — Top-population convexity term anchored at CGC 9.8 (Ch. 3, Eq 3.7)",
        "e(g) / Grade Elasticity — Local percentage price sensitivity to grade g: β_1 + 2*β_2*ln(g/9.8) (Ch. 3, Eq 3.10)",
    ],
    "s2-ep04": [
        "Q_float(k, g), h_{k,g} — Grade-specific tradable float and hoard lockup fraction (Ch. 4, Eq 4.4; recalls Ch. 2 Eq 2.10)",
        "PHI (φ) — Poisson trading hazard rate for non-hoarded copies (Ch. 4, Eq 4.5)",
        "OMEGA (Ω_processing, Ω_inventory, Ω_adverse) — Bid-ask spread decomposition: processing, inventory, adverse selection (Ch. 4, Eq 4.10)",
        "LAMBDA (λ_Kyle) — Kyle's price-impact coefficient ΔP ≈ λ_Kyle * Q (Ch. 4, Eq 4.12; distinct from Ch. 1 decay LAMBDA)",
    ],
    "s2-ep05": [
        "THETA (θ_W, θ_L, θ_σ), LAMBDA (λ) — Trader burnout workload/loss/volatility weights and rest recovery rate (Ch. 5, Eqs 5.3–5.6; distinct from Ch. 4 Kyle's LAMBDA)",
        "KAPPA (κ_τ, κ_S) — Burnout latency penalty and burnout quoted-spread widening penalty (Ch. 5, Eqs 5.8, 5.10)",
        "TAU (τ) — Trader decision latency under burnout (Ch. 5, Eqs 5.7–5.8; distinct from Ch. 2 turnover TAU)",
        "ETA (η_m), DELTA (δ_m) — Skill acquisition rate and skill decay rate; also ETA (η) & PSI (ψ) in counterparty trust update (Ch. 5, Eqs 5.13, 5.27)",
        "ALPHA (α), BETA (β), LAMBDA (λ) — Kahneman-Tversky Prospect Theory gain/loss curvature and loss aversion λ ≈ 2.25 (Ch. 5, Eq 5.18; recalls Ch. 3 hedonic ALPHA/BETA & Ch. 4 Kyle's LAMBDA by contrast)",
        "GAMMA (γ) — Performance incentive carry rate above high-water mark HWM (Ch. 5, Eqs 5.14–5.15)",
        "MU (μ(a)), OMEGA (ω_retention) — Gompertz-Makeham collector mortality hazard and heir collection retention rate (Ch. 5, Eqs 5.28–5.30)",
    ],
    "s2-ep06": [
        "ETA (η) — Exponential attention-attenuation rate in catalyst interest I(t) (Ch. 6, Eq 6.1; distinct from Ch. 5 skill/trust ETA)",
        "KAPPA (κ) — Hyperbolic long-tail cultural memory resistance in 1 + κ*ln(1 + t - t_0) (Ch. 6, Eq 6.1; distinct from Ch. 5 burnout KAPPA)",
        "BETA (β_catalyst), GAMMA (γ_fatigue) — SIR epidemic contagion transmission rate and collector fatigue exit rate (Ch. 6, Eqs 6.3–6.5; distinct from Ch. 3/Ch. 5 BETA & Ch. 5 incentive GAMMA)",
        "ALPHA (α_k), BETA (β_k), TAU (τ), EPSILON (ε) — CE70 single-factor market model and event-study day offset τ for AR and CAR (Ch. 6, Eqs 6.7–6.9; recalls Ch. 2 CE70)",
        "GAMMA (γ), OMEGA (ω) — Damped-oscillator narrative damping rate and natural oscillation frequency (Ch. 6, Eqs 6.10–6.12; critical damping when γ^2 = 4ω^2)",
    ],
    "s2-ep07": [
        "SIGMA (σ_k, σ_I, σ_ε), BETA (β_k) — Index-proxy volatility decomposing systematic CE70 risk and idiosyncratic risk (Ch. 7, Eq 7.2; carries forward Ch. 6 Eq 6.7 BETA_k and Ch. 2 CE70)",
        "XI (ξ), SIGMA (σ) — Generalized Pareto Distribution extreme tail shape index XI and tail scale SIGMA for EVT VaR/ES (Ch. 7, Eqs 7.12–7.13)",
        "OMEGA (Ω) — Omega probability-weighted gain-to-loss ratio above threshold L (Ch. 7, Eq 7.14; distinct from Ch. 4 spread OMEGA & Ch. 6 oscillator OMEGA)",
        "f* (Kelly Criterion) — Optimal fraction of bankroll = (p(b+1) - 1)/b given win probability p and odds b (Ch. 7, Eq 7.16)",
    ],
    "s2-ep08": [
        "HHI — Herfindahl-Hirschman market concentration index across all 25 firms and within each functional group (Ch. 8, Eqs 8.1, 8.6)",
        "ALPHA (α_rep) — Exponential moving average belief/reputation update weight (Ch. 8, Eq 8.9)",
        "CAR, Stressed CAR — Tier 1 Capital Adequacy Ratio under simultaneous equity shock and RWA expansion (Ch. 8, Eqs 8.69, 8.73; directly carries forward Ch. 1 Eq 1.12 CAR)",
        "LCR — Liquidity Coverage Ratio proxy for 30-day crisis stress survival (Ch. 8, Eq 8.66)",
    ],
}

EPISODE_META = {
    "s1-ep01": {
        "order": -1, "season": 1, "code": "S1 · EP 01",
        "title": "The Room Test: From Ten-Cent Newsprint to Fine Art",
        "book_title": "Book One: Panel Profits — The Architecture of Sequential Art Equities",
        "eqlib": None,
        "chapter_html": None,
    },
    "s1-ep24": {
        "order": 0, "season": 1, "code": "S1 · EP 24",
        "title": "The Final Assertion: Measuring Comics Against Comics",
        "book_title": "Book One: Panel Profits — The Architecture of Sequential Art Equities",
        "eqlib": None,
        "chapter_html": None,
    },
    "s2-prologue": {
        "order": 1, "season": 2, "code": "S2 · PROLOGUE",
        "title": "The $6 Million Dime: Birth of Cultural Equity",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_prologue",
        "chapter_html": None,
    },
    "s2-ep01": {
        "order": 2, "season": 2, "code": "S2 · EP 01",
        "title": "Inside the Vault: A Comic Book on a Corporate Balance Sheet",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_ch01",
        "chapter_html": PUB_ED / "BOOK_2_01_CHAPTER_01" / "Book_Two_Chapter_01_Economic_Ontology_Asset_Boundaries_and_Persistence_FINAL_PUBLICATION.html",
    },
    "s2-ep02": {
        "order": 3, "season": 2, "code": "S2 · EP 02",
        "title": "Nine Ages & Gravity Wells: Financial Constellation Theory",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_ch02",
        "chapter_html": PUB_ED / "BOOK_2_02_CHAPTER_02" / "Book_Two_Chapter_02_The_Asset_Universe_Nine_Ages_and_Financial_Constellation_Theory_FINAL_PUBLICATION.html",
    },
    "s2-ep03": {
        "order": 4, "season": 2, "code": "S2 · EP 03",
        "title": "The 12% Graffiti Tax: Hedonic Surfaces & Matrix Pricing",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_ch03",
        "chapter_html": PUB_ED / "BOOK_2_03_CHAPTER_03" / "Book_Two_Chapter_03_Empirical_Valuation_Hedonic_Surfaces_and_Matrix_Pricing_FINAL_PUBLICATION.html",
    },
    "s2-ep04": {
        "order": 5, "season": 2, "code": "S2 · EP 04",
        "title": "Locked in the Hoard: Thin Float, Order Books & Circuit Breakers",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_ch04",
        "chapter_html": PUB_ED / "BOOK_2_04_CHAPTER_04" / "Book_Two_Chapter_04_Scarcity_Hoard_Lockup_Market_Microstructure_and_Order_Books_FINAL_PUBLICATION.html",
    },
    "s2-ep05": {
        "order": 6, "season": 2, "code": "S2 · EP 05",
        "title": "Auction Fever & The $124 Trillion Supply Cliff",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_ch05",
        "chapter_html": PUB_ED / "BOOK_2_05_CHAPTER_05" / "Book_Two_Chapter_05_Human_Capital_Trader_Psychology_and_Generational_Economics_FINAL_PUBLICATION.html",
    },
    "s2-ep06": {
        "order": 7, "season": 2, "code": "S2 · EP 06",
        "title": "Whispers, Rumors & Shockwaves: News and Catalyst Physics",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_ch06",
        "chapter_html": PUB_ED / "BOOK_2_06_CHAPTER_06" / "Book_Two_Chapter_06_News_Catalysts_and_Information_Transmission_FINAL_PUBLICATION.html",
    },
    "s2-ep07": {
        "order": 8, "season": 2, "code": "S2 · EP 07",
        "title": "Hedging Nostalgia: Circuit Breakers, Tail Risk & The Waterfall",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_ch07",
        "chapter_html": PUB_ED / "BOOK_2_07_CHAPTER_07" / "Book_Two_Chapter_07_Risk_Management_Circuit_Breakers_and_Clearinghouse_Solvency_FINAL_PUBLICATION.html",
    },
    "s2-ep08": {
        "order": 9, "season": 2, "code": "S2 · EP 08",
        "title": "Inside the Machine: How Twenty-Five Firms Move a Crash",
        "book_title": "Book Two: Panel Profits — The Necessity and Invention of a Persistent Financial Civilization",
        "eqlib": "eqlib_ch08",
        "chapter_html": PUB_ED / "BOOK_2_08_CHAPTER_08" / "Book_Two_Chapter_08_The_Twenty_Five_Institutional_Firms_and_Market_Civilization_FINAL_PUBLICATION.html",
    },
}

GREEK_WORDS = [
    "eta", "kappa", "lambda", "zeta", "xi", "sigma", "omega", "alpha", "beta",
    "gamma", "delta", "rho", "tau", "theta", "phi", "psi", "mu", "nu", "epsilon",
]
GREEK_RE = re.compile(r"\b(" + "|".join(GREEK_WORDS) + r")\b", re.IGNORECASE)


def enforce_greek_allcaps(text: str) -> str:
    if not text:
        return text
    # Don't touch words inside URLs or standard words like "beta" only if "Private Beta"
    def repl(m):
        w = m.group(1)
        # Keep "Beta" in "Private Beta" untouched
        start = max(0, m.start() - 10)
        ctx = text[start:m.start()].lower()
        if w.lower() == "beta" and "private " in ctx:
            return w
        return w.upper()
    return GREEK_RE.sub(repl, text)


def load_chapter_equations(eqlib_name: str | None) -> list[dict]:
    if not eqlib_name:
        return []
    mod = __import__(eqlib_name)
    E = getattr(mod, "E", {})
    src_txt = (BOOK_BUILDER / f"{eqlib_name}.py").read_text(encoding="utf8")
    # Grab comment above each E["..."]
    comment_map = {}
    prev_comment = ""
    for ln in src_txt.splitlines():
        s = ln.strip()
        if s.startswith("# "):
            prev_comment = s[2:].strip()
        elif s.startswith('E["') or s.startswith("E['"):
            m = re.match(r'E\[["\']([^"\']+)["\']\]', s)
            if m:
                comment_map[m.group(1)] = prev_comment
                prev_comment = ""
    out = []
    for k, mml in E.items():
        if "(not used)" in mml:
            continue
        plain = html_mod.unescape(re.sub(r"<[^>]+>", " ", mml))
        plain = re.sub(r"\s+", " ", plain).strip()
        out.append({"eq_id": k, "label": comment_map.get(k, f"Equation {k}"), "plain": plain})
    return out


def extract_plate_catalog(html_path: Path | None) -> list[dict]:
    if not html_path or not html_path.exists():
        return []
    raw = html_path.read_text(encoding="utf8", errors="ignore")
    out = []
    for idx, m in enumerate(re.finditer(
        r'<figure class="plate[^"]*"><img[^>]+src="data:image/(?:jpeg|png);base64,([^"]+)"[^>]*>(?:<figcaption>(.*?)</figcaption>)?',
        raw,
        flags=re.S,
    )):
        cap = html_mod.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(2) or ""))).strip()
        if not cap or re.fullmatch(r"Plate\s+\d+\.\s*Plate\.?", cap):
            continue
        out.append({"plate_idx": idx, "caption": cap})
    return out


def list_local_covers() -> list[str]:
    names = []
    for base in (COVERS_DIR, COVERS_DIR / "ce70"):
        if base.exists():
            for p in sorted(base.iterdir()):
                if p.suffix.lower() in (".jpg", ".jpeg", ".png"):
                    rel = p.relative_to(COVERS_DIR).as_posix()
                    names.append(rel)
    return names[:160]


def fetch_wikipedia_page_image(article_titles: list[str]) -> tuple[Path | None, str]:
    """Fetch the verified lead photograph of exact English Wikipedia articles via `prop=pageimages`.
    Eliminates bogus keyword-search matches (like 'Tom Price' for 'price') by resolving real named
    people, institutions, places, and scientific concepts directly."""
    headers = {"User-Agent": "PanelProfitsBroadcastBot/1.0 (https://comicbookstockexchange.com)"}
    for title in article_titles:
        if not title or not title.strip():
            continue
        t_clean = title.strip()
        key = hashlib.sha1(t_clean.lower().encode()).hexdigest()[:14]
        cached = CACHE_DIR / f"wp_{key}.jpg"
        meta_p = CACHE_DIR / f"wp_{key}.json"
        if cached.exists() and cached.stat().st_size > 15000 and meta_p.exists():
            meta = json.loads(meta_p.read_text(encoding="utf8"))
            return cached, meta.get("title", t_clean)

        # First resolve exact or top Wikipedia article via opensearch/query
        params = urllib.parse.urlencode({
            "action": "query",
            "titles": t_clean,
            "redirects": "1",
            "prop": "pageimages|info",
            "piprop": "thumbnail|name",
            "pithumbsize": "1400",
            "format": "json",
        })
        url = f"https://en.wikipedia.org/w/api.php?{params}"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf8"))
        except Exception:
            continue

        pages = list((data.get("query") or {}).get("pages", {}).values())
        thumb_url = None
        resolved_title = t_clean
        img_name = ""
        for pg in pages:
            if pg.get("missing") is not None:
                continue
            resolved_title = pg.get("title", t_clean)
            img_name = str(pg.get("pageimage", "")).lower()
            th = pg.get("thumbnail") or {}
            if th.get("source"):
                thumb_url = th["source"]
                break

        if not thumb_url:
            continue
        if any(b in img_name for b in (".gif", "logo", "icon", "flag_of", "coat_of_arms", "disambig", "seal_of")):
            continue

        try:
            req2 = urllib.request.Request(thumb_url, headers=headers)
            with urllib.request.urlopen(req2, timeout=25) as r2:
                raw = r2.read()
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            if im.width < 450 or im.height < 320:
                continue
            ratio = im.width / max(1, im.height)
            if ratio < 0.50 or ratio > 2.6:
                continue
            im.save(cached, "JPEG", quality=92)
            meta_p.write_text(json.dumps({"query": t_clean, "title": resolved_title, "pageimage": img_name, "url": thumb_url}), encoding="utf8")
            time.sleep(0.2)
            return cached, f"{resolved_title} ({img_name})"
        except Exception:
            continue
    return None, ""


def gemini_curate_storyboard(ep_id: str, tx: dict, eqs: list[dict], plates: list[dict], covers: list[str]) -> list[dict]:
    meta = EPISODE_META[ep_id]
    dur = tx["duration_sec"]
    # Build condensed timestamped transcript (1 line every ~15 seconds so Gemini sees the ENTIRE episode cleanly)
    lines = []
    bucket_t = 0.0
    bucket_txt = []
    for seg in tx["segments"]:
        if seg["start"] - bucket_t >= 18.0 and bucket_txt:
            m, s = divmod(int(bucket_t), 60)
            lines.append(f"[{m:02d}:{s:02d} ({int(bucket_t)}s)] " + " ".join(bucket_txt))
            bucket_t = seg["start"]
            bucket_txt = []
        bucket_txt.append(seg["text"])
    if bucket_txt:
        m, s = divmod(int(bucket_t), 60)
        lines.append(f"[{m:02d}:{s:02d} ({int(bucket_t)}s)] " + " ".join(bucket_txt))
    transcript_block = "\n".join(lines)

    # Prior chapters cumulative variable origins (strictly ordered before current episode)
    prior_vars = []
    for k, m_info in sorted(EPISODE_META.items(), key=lambda kv: kv[1]["order"]):
        if m_info["order"] <= meta["order"]:
            tag = "CURRENT EPISODE" if k == ep_id else f"PRIOR ({m_info['code']})"
            for v in CUMULATIVE_VARIABLE_LEDGER.get(k, []):
                prior_vars.append(f"- [{tag}] {v}")

    eq_list_str = "\n".join(f"- eq_id=\"{e['eq_id']}\" | {e['label']} | Formula: {e['plain']}" for e in eqs) or "(No formal eqlib for this episode; focus on real photos & key covers)"
    plate_list_str = "\n".join(f"- plate_idx={p['plate_idx']}: {p['caption'][:180]}" for p in plates) or "(No book plates)"

    target_beats = max(18, min(30, int(round(dur / 105.0))))

    prompt = f"""You are the Executive Documentary Producer for "The Four-Color Vault" (Panel Profits broadcast).
You are designing the exact timed 1080p visual storyboard for {meta['code']}: "{meta['title']}" (duration: {int(dur)} seconds).

CRITICAL EDITORIAL & VISUAL RULES (VIOLATION = REJECTION):
1. EVERY SINGLE CARD must be directly tied to WHAT THE HOSTS ARE ACTUALLY SAYING during that exact timestamp window in the transcript below!
2. DO NOT USE RANDOM COMIC COVERS AS FILLER! Like a prestige financial documentary (Season 1), `kind: "visual_photo"` cards MUST specify EXACT, REAL ENGLISH WIKIPEDIA ARTICLE TITLES in `wiki_articles` (e.g., `["New York Stock Exchange", "Wall Street"]`, `["Eugene Fama", "University of Chicago"]`, `["Thomas Bayes", "Bayesian inference"]`, `["Daniel Kahneman", "Prospect theory"]`, `["Herbert A. Simon", "Carnegie Mellon University"]`, `["Jack Kirby", "Stan Lee"]`, `["San Diego Comic-Con", "Comic book convention"]`, `["Federal Reserve Bank of New York", "Bank vault"]`, `["Sotheby's", "Auction"]`, `["Ticker tape", "Stock ticker"]`, `["Harmonic oscillator", "Damping"]`, `["Compartmental models in epidemiology", "Epidemic"]`, `["Svante Arrhenius", "Paper conservation"]`, `["Black Monday (1987)", "Wall Street Crash of 1929"]`, `["Trading curb", "Circuit breaker (finance)"]`, `["Benjamin Graham", "Security Analysis (book)"]`, `["John Larry Kelly Jr.", "Kelly criterion"]`, `["Vilfredo Pareto", "Generalized Pareto distribution"]`, `["Marvel Cinematic Universe", "Hollywood"]`, `["Newsstand", "Printing press"]`, `["Rare book", "Library of Congress"]`).
   - NEVER put abstract phrases like "market spread" or "price changes" in `wiki_articles` — ONLY real Wikipedia article titles of concrete people, buildings, historical events, institutions, objects, or scientific models!
   - Include 3 to 5 pertinent `kind: "book_plate"` beats ONLY when the hosts are discussing concepts directly illustrated by one of the chapter's real book plates (using that plate's accurate book caption).
   - For Season 2 episodes, include `kind: "studio_booth"` ONCE near the opening (~20–100s) and `kind: "studio_book"` ONCE around ~65–85% through to showcase Marcus Vance & Dr. Elena Rostovo in the Season 2 studio booth and holding Book Two.
3. DEDICATED EQUATION BREAKDOWN CARDS (`kind: "equation_card"`) — HIGH PRIORITY!:
   - Whenever AVAILABLE CHAPTER EQUATIONS is non-empty, you MUST include **5 to 8 `equation_card` beats** synced to the EXACT timestamps where the hosts discuss each mathematical formula, model, decay rate, elasticity, spread, contagion, oscillator, event study, tail risk, Kelly sizing, or capital ratio!
   - Pick the exact `eq_id` from the AVAILABLE CHAPTER EQUATIONS list below (each `eq_id` used at most once).
   - Break down EVERY variable in `variables` as objects `{{"symbol": "ETA (η)", "meaning": "...", "origin": "..."}}` (3 to 6 variables per card).
   - MANDATORY: Every Greek letter name spelled out ANYWHERE (`symbol`, `meaning`, `origin`, `headline`, `bullets`, `caption`) MUST BE ALL-CAPS: `ETA`, `KAPPA`, `LAMBDA`, `BETA`, `GAMMA`, `ALPHA`, `DELTA`, `SIGMA`, `OMEGA`, `TAU`, `XI`, `ZETA`, `THETA`, `PHI`, `PSI`, `MU`, `NU`, `EPSILON` — NEVER `Eta` or `Kappa`!
   - MANDATORY CROSS-EPISODE PIGGYBACKING: Whenever a variable reuses or builds upon a variable from an earlier chapter (see CUMULATIVE VARIABLE LEDGER below), populate `origin` with a crisp recall note (e.g., `"Ch. 6 Eq 6.1 (distinct from Ch. 5 burnout KAPPA)"` or `"Carries forward Ch. 2 Eq 2.10 tradable float"` or `"Carries forward Ch. 6 Eq 6.7 CE70 BETA"`).
4. PRODUCT, BOOK TITLE & AUTHOR ATTRIBUTION RULES:
   - **Panel Profits** is the name of the APPLICATION. **The Comic Book Stock Exchange** is the trading PLATFORM component inside Panel Profits. Never blur the two.
   - **Book One (Season 1):** *Panel Profits: The Architecture of Sequential Art Equities*.
   - **Book Two (Season 2):** *Panel Profits: The Necessity and Invention of a Persistent Financial Civilization*.
   - **Author Name Cadence:** NEVER truncate "Gregory D. Goyins". Do NOT repeat "Gregory D. Goyins" on every card! Use **"Goyins"** or **"Goyins' Book Two"** or the specific book title (*The Necessity and Invention of a Persistent Financial Civilization* for Season 2, *The Architecture of Sequential Art Equities* for Season 1) naturally on ~5–8 cards so viewers are reminded to pick up the book to follow along without wearing out the author's name!
5. FULL ACCURATE DESCRIPTIVE CAPTIONS UNDERNEATH EVERY IMAGE:
   - Every card MUST have an informative, accurate 2-sentence documentary `caption` explaining BOTH what the image/photograph specifically depicts (matching the exact Wikipedia article or book plate!) AND why it connects to the economic/historical concept being discussed right then (just like the scholarly captions in the book).
6. CLEAN SLIDE COPY:
   - `kicker`: short ALL-CAPS section label (2–5 words).
   - `headline`: crisp 4–9 word documentary title reflecting the hosts' current point.
   - `bullets`: EXACTLY 3 sharp, complete sentences (10–22 words each) summarizing what Marcus & Elena are actually saying in that window. NO leading dashes (`- `), NO table headers, NO truncated text!

AVAILABLE CHAPTER EQUATIONS (use exact `eq_id` for `equation_card`):
{eq_list_str}

CUMULATIVE CROSS-EPISODE VARIABLE LEDGER (use for `origin` recall notes):
{chr(10).join(prior_vars)}

AVAILABLE CHAPTER BOOK PLATES (use `plate_idx` ONLY when the hosts discuss that topic/issue):
{plate_list_str}

AVAILABLE LOCAL COMIC COVERS (use filename ONLY when the hosts explicitly mention that exact comic):
{", ".join(covers[:90])}

Produce a JSON object {{"beats": [...]}} of {target_beats} non-overlapping sequential storyboard beats covering `start_sec: 18` through `end_sec: {int(dur)}` with NO gaps.
Each object MUST follow this exact JSON schema:
{{
  "start_sec": number,
  "end_sec": number,
  "kind": "visual_photo" | "equation_card" | "book_plate" | "comic_cover" | "studio_booth" | "studio_book",
  "kicker": "SHORT ALL CAPS KICKER",
  "headline": "Sharp Documentary Headline",
  "bullets": ["Complete takeaway sentence 1.", "Complete takeaway sentence 2.", "Complete takeaway sentence 3."],
  "caption": "Accurate 2-sentence scholarly caption describing what is pictured and why it matters to this exact point in the broadcast.",
  "book_ref": "Optional short follow-along cue (e.g. 'Book Two, Ch. 6 · Goyins' — include on ~half of cards, empty string on others)",
  "wiki_articles": ["Exact English Wikipedia Article Title 1", "Exact Fallback Wikipedia Article Title 2"],
  "eq_id": "exact eq_id string if kind==equation_card else empty string",
  "eq_title": "Short title of the equation if kind==equation_card else empty string",
  "variables": [{{"symbol": "KAPPA (κ)", "meaning": "Long-tail cultural memory resistance", "origin": "Ch. 6 Eq 6.1 (distinct from Ch. 5 burnout KAPPA)"}}],
  "plate_idx": -1,
  "cover_file": ""
}}

Return ONLY a valid JSON object of the form {{"beats": [...]}} containing the array of beat objects. No markdown fences, no commentary.

TIMESTAMPED EPISODE TRANSCRIPT:
{transcript_block}
"""

    url = "https://api.openai.com/v1/chat/completions"
    body = json.dumps({
        "model": "gpt-4o",
        "temperature": 0.25,
        "response_format": {"type": "json_object"},
        "max_tokens": 16000,
        "messages": [
            {"role": "system", "content": "You are an elite documentary broadcast producer. Return strictly valid JSON with top-level key 'beats'."},
            {"role": "user", "content": prompt},
        ],
    }).encode("utf8")
    req = urllib.request.Request(
        url,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {OPENAI_KEY}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=240) as resp:
        res = json.loads(resp.read().decode("utf8"))
    raw_text = res["choices"][0]["message"]["content"].strip()
    parsed = json.loads(raw_text)
    beats = parsed["beats"] if isinstance(parsed, dict) and "beats" in parsed else parsed
    return beats


def curate_episode(ep_id: str, force: bool = False) -> Path:
    out_path = SB_DIR / f"{ep_id}.json"
    if out_path.exists() and not force:
        d = json.loads(out_path.read_text(encoding="utf8"))
        print(f"[{ep_id}] Storyboard cached ({len(d['beats'])} beats)", flush=True)
        return out_path

    tx_path = TX_DIR / f"{ep_id}.json"
    if not tx_path.exists():
        raise FileNotFoundError(f"Transcript missing: {tx_path}")
    tx = json.loads(tx_path.read_text(encoding="utf8"))
    meta = EPISODE_META[ep_id]
    eqs = load_chapter_equations(meta["eqlib"])
    plates = extract_plate_catalog(meta["chapter_html"])
    covers = list_local_covers()
    valid_eq_ids = {e["eq_id"] for e in eqs}
    plate_by_idx = {p["plate_idx"]: p for p in plates}

    print(f"[{ep_id}] Curating audio-synced storyboard ({len(tx['segments'])} segs, {len(eqs)} eqs, {len(plates)} plates)...", flush=True)
    beats = gemini_curate_storyboard(ep_id, tx, eqs, plates, covers)

    # Post-process, enforce all rules, and resolve/download verified high-res photos!
    cleaned = []
    used_photos = set()
    generic_fallbacks = [
        ["New York Stock Exchange", "Wall Street"],
        ["Federal Reserve Bank of New York", "Bank vault"],
        ["Sotheby's", "Auction"],
        ["Library of Congress", "Rare book"],
        ["Printing press", "Newspaper"],
        ["Chicago Board of Trade", "London Stock Exchange"],
        ["Ticker tape", "Stock market"],
        ["Nasdaq", "Financial District, Manhattan"],
        ["New York Public Library", "Bookbinding"],
        ["Smithsonian Institution", "Museum"],
        ["Gold", "United States Mint"],
        ["San Diego Convention Center", "Comic book"],
        ["University of Chicago", "Harvard Business School"],
        ["Paper", "Pulp (paper)"],
        ["Christie's", "Art auction"],
        ["Frankfurt Stock Exchange", "Tokyo Stock Exchange"],
    ]
    used_eqs = set()
    fb_cursor = 0

    for idx, b in enumerate(beats):
        kind = b.get("kind", "visual_photo")
        b["kicker"] = enforce_greek_allcaps(str(b.get("kicker", "FORENSIC ANALYSIS")).strip())[:54]
        b["headline"] = enforce_greek_allcaps(str(b.get("headline", "")).strip())[:78]
        # Clean bullets strictly (strip leading dashes/bullets, enforce Greek ALL-CAPS)
        raw_buls = b.get("bullets") or []
        buls = []
        for x in raw_buls[:3]:
            s = re.sub(r"^[\-\•\*\s]+", "", str(x).strip())
            s = enforce_greek_allcaps(s)
            if s:
                buls.append(s)
        b["bullets"] = buls
        b["caption"] = enforce_greek_allcaps(str(b.get("caption", "")).strip())
        b["book_ref"] = str(b.get("book_ref", "")).strip()

        # Normalize equation cards (deduplicate eq_id across beats)
        if kind == "equation_card":
            eq_id = str(b.get("eq_id", "")).strip()
            if eq_id not in valid_eq_ids:
                m = re.search(r"([P\d]+\.\d+)", eq_id)
                if m and m.group(1) in valid_eq_ids:
                    eq_id = m.group(1)
                else:
                    kind = "visual_photo"
            if kind == "equation_card" and eq_id in used_eqs:
                kind = "visual_photo"
            if kind == "equation_card":
                used_eqs.add(eq_id)
                b["eq_id"] = eq_id
                b["eq_title"] = enforce_greek_allcaps(str(b.get("eq_title", f"Equation {eq_id}")).strip())
                clean_vars = []
                for v in (b.get("variables") or [])[:6]:
                    clean_vars.append({
                        "symbol": enforce_greek_allcaps(str(v.get("symbol", "")).strip()),
                        "meaning": enforce_greek_allcaps(str(v.get("meaning", "")).strip()),
                        "origin": enforce_greek_allcaps(str(v.get("origin", "")).strip()),
                    })
                b["variables"] = clean_vars

        # Validate plate_idx
        if kind == "book_plate":
            pidx = int(b.get("plate_idx", -1))
            if pidx not in plate_by_idx:
                kind = "visual_photo"
            else:
                # Ensure accurate full book description!
                if len(b["caption"]) < 60:
                    b["caption"] = plate_by_idx[pidx]["caption"]

        # Validate cover_file
        if kind == "comic_cover":
            cf = str(b.get("cover_file", "")).strip()
            if not cf or not (COVERS_DIR / cf).exists():
                kind = "visual_photo"

        # Resolve real Wikipedia article lead photo if visual_photo
        if kind == "visual_photo":
            qs = list(b.get("wiki_articles") or b.get("wiki_queries") or [])
            path, wtitle = fetch_wikipedia_page_image(qs)
            # Avoid exact duplicate photo back-to-back
            if path is None or str(path) in used_photos:
                for _ in range(len(generic_fallbacks)):
                    fb_q = generic_fallbacks[fb_cursor % len(generic_fallbacks)]
                    fb_cursor += 1
                    p2, wt2 = fetch_wikipedia_page_image(fb_q)
                    if p2 and str(p2) not in used_photos:
                        path, wtitle = p2, wt2
                        break
            if path:
                used_photos.add(str(path))
                b["resolved_image"] = str(path)
                b["wiki_title"] = wtitle
            else:
                # Fall back to studio booth candid if Season 2
                b["kind"] = "studio_booth" if meta["season"] == 2 else "comic_cover"
                kind = b["kind"]

        b["kind"] = kind
        cleaned.append(b)

    # Ensure monotonic non-overlapping coverage from 18s to duration
    dur = float(tx["duration_sec"])
    for i, b in enumerate(cleaned):
        b["start_sec"] = 18.0 if i == 0 else float(cleaned[i - 1]["end_sec"])
        if i == len(cleaned) - 1:
            b["end_sec"] = round(dur, 2)
        else:
            nxt = float(cleaned[i + 1].get("start_sec", b["start_sec"] + 60.0))
            b["end_sec"] = round(max(b["start_sec"] + 15.0, min(dur - 15.0, nxt)), 2)

    out_obj = {
        "id": ep_id,
        "code": meta["code"],
        "title": meta["title"],
        "season": meta["season"],
        "book_title": meta["book_title"],
        "eqlib": meta["eqlib"],
        "duration_sec": dur,
        "beats": cleaned,
    }
    out_path.write_text(json.dumps(out_obj, indent=2), encoding="utf8")
    counts = {}
    for b in cleaned:
        counts[b["kind"]] = counts.get(b["kind"], 0) + 1
    print(f"[{ep_id}] Saved storyboard {out_path.name}: {len(cleaned)} beats {counts}", flush=True)
    return out_path


if __name__ == "__main__":
    targets = [a for a in sys.argv[1:] if a != "--force"]
    force = "--force" in sys.argv[1:]
    if not targets:
        targets = list(EPISODE_META.keys())
    for ep in targets:
        curate_episode(ep, force=force)
