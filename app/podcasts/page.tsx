"use client";

import { podcastAudioUrl, podcastVideoUrl } from "@/lib/media-url";
import React, { useState, useEffect, useRef } from "react";
import EditorialStickyNav from "@/components/navigation/EditorialStickyNav";
import { PodcastRoadmapAndSignup } from "@/components/PodcastRoadmapAndSignup";

const PREVIEW_LIMIT_SECONDS = 120;
const MAX_FREE_PREVIEWS = 3;
const PREVIEW_HISTORY_STORAGE_KEY = "cbse_podcast_preview_ids";
const PREVIEW_COOKIE_NAME = "cbse_pp_preview_ids";
const UNLOCK_STORAGE_KEY = "cbse_podcast_vault_unlocked";
const UNLOCK_COOKIE_NAME = "cbse_pp_vault_unlocked";

function readCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

function writePersistentCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 365;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function readPersistedPreviewIds(): string[] {
  const merged = new Set<string>();
  try {
    const raw = localStorage.getItem(PREVIEW_HISTORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === "string" && id.trim()) merged.add(id.trim());
        }
      }
    }
  } catch {
    // ignore storage read error
  }
  try {
    const cookieRaw = readCookieValue(PREVIEW_COOKIE_NAME);
    if (cookieRaw) {
      for (const id of cookieRaw.split(",")) {
        if (id.trim()) merged.add(id.trim());
      }
    }
  } catch {
    // ignore cookie read error
  }
  return Array.from(merged);
}

function persistPreviewIds(ids: string[]) {
  const unique = Array.from(new Set(ids));
  try {
    localStorage.setItem(PREVIEW_HISTORY_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // ignore storage write error
  }
  try {
    writePersistentCookie(PREVIEW_COOKIE_NAME, unique.join(","));
  } catch {
    // ignore cookie write error
  }
}

function readPersistedUnlocked(): boolean {
  try {
    if (localStorage.getItem(UNLOCK_STORAGE_KEY) === "true") return true;
  } catch {
    // ignore
  }
  try {
    if (readCookieValue(UNLOCK_COOKIE_NAME) === "1") return true;
  } catch {
    // ignore
  }
  return false;
}

function persistUnlocked(email: string) {
  try {
    localStorage.setItem(UNLOCK_STORAGE_KEY, "true");
    localStorage.setItem("cbse_podcast_user_email", email);
  } catch {
    // ignore
  }
  try {
    writePersistentCookie(UNLOCK_COOKIE_NAME, "1");
  } catch {
    // ignore
  }
}

type PodcastCollection = "season-1" | "season-2" | "specials";

interface Episode {
  id: string;
  number: number;
  code: string;
  collection: PodcastCollection;
  title: string;
  subtitle: string;
  duration: string;
  slug: string;
  driveFileId: string;
  videoFile?: string;
  audioFile?: string;
  status?: "live" | "refreshing";
  description: string;
  tag: string;
}

const DRIVE_FOLDER_URL =
  "https://drive.google.com/drive/folders/14y4jmA9A3caHIWPoRBX0sbtJ0GUGV-fR";

const drivePreviewUrl = (fileId: string) =>
  `https://drive.google.com/file/d/${fileId}/preview`;

const driveViewUrl = (fileId: string) =>
  `https://drive.google.com/file/d/${fileId}/view?usp=sharing`;

const driveDownloadUrl = (fileId: string) =>
  `https://drive.google.com/uc?export=download&id=${fileId}`;

const EPISODES: Episode[] = [
  // ── SEASON 1: THE FOUR-COLOR VAULT (CANONICAL BOOK ONE · 1080P HD MASTERS) ──
  {
    id: "ep-01",
    number: 1,
    code: "S1 · EP 01",
    collection: "season-1",
    title: "The Room Test: From Ten-Cent Newsprint to Fine Art",
    subtitle: "Prologue & Chapter 1 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "53m 33s",
    slug: "s1-ep01-from-newsprint-relics-to-the-room-test",
    driveFileId: "1vn3oPIvINuNI9JFwvbhH0qe2IH_nbMXj",
    videoFile: podcastVideoUrl("s1-ep01.mp4?v=6"),
    audioFile: podcastAudioUrl("s1-ep01-from-newsprint-relics-to-the-room-test.m4a?v=6"),
    status: "live",
    description:
      "Marcus Vance and Dr. Elena Rostovo open The Four-Color Vault with the Prologue and Chapter 1: why ten-cent disposable newsprint entered fine-art rooms, and how Panel Profits trains collectors in a 100% virtual-currency simulation with zero real money at risk.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-02",
    number: 2,
    code: "S1 · EP 02",
    collection: "season-1",
    title: "Genesis (1895–1955): Platinum, Golden & Atomic",
    subtitle: "Chapter 2 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "47m 14s",
    slug: "s1-ep02-genesis-1895-1955-platinum-golden-atomic",
    driveFileId: "1ZEWj5FflpgDbwdjHJLfWghNK3Hkmqz0k",
    videoFile: podcastVideoUrl("s1-ep02.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep02-genesis-1895-1955-platinum-golden-atomic.m4a?v=5"),
    status: "live",
    description:
      "Marcus Vance and Dr. Elena Rostovo trace six foundational decades from Victorian newspaper strips and Platinum Age prototypes through Action Comics #1, wartime scrap drives, and the 1954 censorship crucible.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-03",
    number: 3,
    code: "S1 · EP 03",
    collection: "season-1",
    title: "The Other Precious Metals: Silver & Bronze",
    subtitle: "Chapter 3 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "44m 24s",
    slug: "s1-ep03-the-other-precious-metals",
    driveFileId: "1z-Wvs-1ZwMJb4XJNMCv2iOSPkndutwhJ",
    videoFile: podcastVideoUrl("s1-ep03.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep03-the-other-precious-metals.m4a?v=5"),
    status: "live",
    description:
      "From Showcase #4 and the Marvel creative explosion to the 1970s Bronze Age, direct-market comic shops, and the emergence of the first institutional collector census and price-guide discipline.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-04",
    number: 4,
    code: "S1 · EP 04",
    collection: "season-1",
    title: "The Speculator Boom & Postmodern Reckoning (1985–Present)",
    subtitle: "Chapter 4 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "42m 32s",
    slug: "s1-ep04-the-modern-and-postmodern-ledger",
    driveFileId: "12elXWBXJpdi1QyDiXawrs9AZ5fsAxQdo",
    videoFile: podcastVideoUrl("s1-ep04.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep04-the-modern-and-postmodern-ledger.m4a?v=5"),
    status: "live",
    description:
      "Dissecting the 1990s polybagged speculator bubble, the 1996 retail bust, third-party ultrasonic encapsulation in 2000, and how digital census ledgers reshaped modern sequential-art collecting.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-05",
    number: 5,
    code: "S1 · EP 05",
    collection: "season-1",
    title: "The Secular Temple: Inside the Virtual Trading Floor",
    subtitle: "Chapter 5 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "19m 51s",
    slug: "s1-ep05-the-secular-temple",
    driveFileId: "1ZUh7-O6ofdiajSdokmsbf8h4j_JwYXdW",
    videoFile: podcastVideoUrl("s1-ep05.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep05-the-secular-temple.m4a?v=5"),
    status: "live",
    description:
      "How Panel Profits models a real financial exchange using 100% virtual game currency, simulated brokers, and simulated clients—so you practice reading market mechanics risk-free before ever buying real comics at auction.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-06",
    number: 6,
    code: "S1 · EP 06",
    collection: "season-1",
    title: "The CE70 Sovereign Index: Seventy Books That Move the Market",
    subtitle: "Chapter 6 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "37m 22s",
    slug: "s1-ep06-the-ce70-index-and-derivatives",
    driveFileId: "16DXGIo_dTDmv4HGAl0VfR8rzvs5QHpKg",
    videoFile: podcastVideoUrl("s1-ep06.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep06-the-ce70-index-and-derivatives.m4a?v=5"),
    status: "live",
    description:
      "Inside the 70-comic CE70 benchmark and virtual-currency derivative contracts: how simulated options, futures, and index weighting mirror real institutional markets without a single real dollar changing hands.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-07",
    number: 7,
    code: "S1 · EP 07",
    collection: "season-1",
    title: "Thirty-Two Dimensions of Value: Non-Linear Price Curves",
    subtitle: "Chapter 7 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "41m 03s",
    slug: "s1-ep07-non-linear-progression",
    driveFileId: "1XRLKmbQ_dCZXkenz519ieYccFOud8PrU",
    videoFile: podcastVideoUrl("s1-ep07.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep07-non-linear-progression.m4a?v=5"),
    status: "live",
    description:
      "Why real collectible markets move in sudden non-linear regime shifts rather than smooth straight lines—and how practicing inside a zero-real-money simulation builds composure for real auction rooms.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-08",
    number: 8,
    code: "S1 · EP 08",
    collection: "season-1",
    title: "Whitfield University & The Apprenticeship Desk",
    subtitle: "Chapter 8 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "56m 08s",
    slug: "s1-ep08-the-university-and-the-trading-desk",
    driveFileId: "1FBqcCobmyluU4U3IDHjkrVOF3uF7xQ81",
    videoFile: podcastVideoUrl("s1-ep08.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep08-the-university-and-the-trading-desk.m4a?v=5"),
    status: "live",
    description:
      "Just as commercial pilots master emergencies inside a Boeing 777 flight simulator before touching real passengers, Panel Profits pairs structured curriculum with simulated order-book execution using strictly virtual game funds.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-09",
    number: 9,
    code: "S1 · EP 09",
    collection: "season-1",
    title: "Career Authority: Ticket Limits & Firewalled Ledgers",
    subtitle: "Chapter 9 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "45m 30s",
    slug: "s1-ep09-career-authority-and-segregated-sheets",
    driveFileId: "1eomxrNcpdD1Fgfb5945G2VvvU_p-PelJ",
    videoFile: podcastVideoUrl("s1-ep09.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep09-career-authority-and-segregated-sheets.m4a?v=5"),
    status: "live",
    description:
      "How simulated institutional desks, fiduciary mandates, and segregated virtual balance sheets teach real-world position sizing and conflict-of-interest guardrails with zero real money changing hands.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-10",
    number: 10,
    code: "S1 · EP 10",
    collection: "season-1",
    title: "The Twenty-Five Houses: Medallion to Shadow Syndicate",
    subtitle: "Chapter 10 · Semantic-Matched 1080p HD Broadcast Master",
    duration: "43m 06s",
    slug: "s1-ep10-the-twenty-five-firms",
    driveFileId: "1X0FOH8WGOVCsc14f-hin0pz37HdDCn9x",
    videoFile: podcastVideoUrl("s1-ep10.mp4?v=5"),
    audioFile: podcastAudioUrl("s1-ep10-the-twenty-five-firms.m4a?v=5"),
    status: "live",
    description:
      "Meet the twenty-five simulated market institutions—market makers, custodians, research desks, and clearing entities modeled as realistic simulants so traders learn how real financial ecosystems interact.",
    tag: "1080P HD · LIVE",
  },

  // ── SEASON 1 · ACT II (CHAPTERS 11–24) ────────────────────────────────────
  {
    id: "ep-11",
    number: 11,
    code: "S1 · EP 11",
    collection: "season-1",
    title: "The Equation Desk: Replacement Cost & Scarcity Math",
    subtitle: "Chapter 11 · 1080p HD Broadcast Master",
    duration: "42m 49s",
    slug: "s1-ep11-financial-formulas-and-comic-market-mathematics",
    driveFileId: "1x9JemHMomspdpQCfAekqi4ATQNcuOftJ",
    videoFile: podcastVideoUrl("s1-ep11.mp4?v=5"),
    status: "live",
    description:
      "Episode 11 of The Four-Color Vault, covering Chapter 11: replacement cost equations, survival probabilities, and quantitative scarcity math.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-12",
    number: 12,
    code: "S1 · EP 12",
    collection: "season-1",
    title: "Anatomy of a Slab: Paper, Staple & Census Geometry",
    subtitle: "Chapter 12 · 1080p HD Broadcast Master",
    duration: "47m 20s",
    slug: "s1-ep12-the-anatomy-of-sequential-assets",
    driveFileId: "1ZRDyGUwlaTFHgl_MWQiiz833LzqvBEmU",
    videoFile: podcastVideoUrl("s1-ep12.mp4?v=5"),
    status: "live",
    description:
      "Episode 12 of The Four-Color Vault, covering Chapter 12: physical construction, grading bands, and census population geometry.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-13",
    number: 13,
    code: "S1 · EP 13",
    collection: "season-1",
    title: "The 1954 Bonfires: Censorship, Panic & Pre-Code Survival",
    subtitle: "Chapter 13 · 1080p HD Broadcast Master",
    duration: "44m 23s",
    slug: "s1-ep13-the-censorship-bonfires-and-the-1954-crucible",
    driveFileId: "1PgP8BGaNHcyko_b3TppYvVfcT-Zuxb84",
    videoFile: podcastVideoUrl("s1-ep13.mp4?v=5"),
    status: "live",
    description:
      "Episode 13 of The Four-Color Vault, covering Chapter 13: Senate hearings, comic burnings, and the creation of pre-Code scarcity.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-14",
    number: 14,
    code: "S1 · EP 14",
    collection: "season-1",
    title: "Work-for-Hire: The $130 Check & Creator Ownership Wars",
    subtitle: "Chapter 14 · 1080p HD Broadcast Master",
    duration: "42m 32s",
    slug: "s1-ep14-work-for-hire-creator-labor-and-ownership",
    driveFileId: "1pei4K0cTWP9eHhBj9TxUfQnu4n-Z8AZl",
    videoFile: podcastVideoUrl("s1-ep14.mp4?v=5"),
    status: "live",
    description:
      "Episode 14 of The Four-Color Vault, covering Chapter 14: studio sweatshops, Siegel & Shuster's $130 check, and the battle over creator rights.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-15",
    number: 15,
    code: "S1 · EP 15",
    collection: "season-1",
    title: "The 100-Year Lignin Bomb: Chemistry of Decay & Preservation",
    subtitle: "Chapter 15 · 1080p HD Broadcast Master",
    duration: "19m 50s",
    slug: "s1-ep15-the-chemistry-of-decay",
    driveFileId: "1SV_rINhWguN-TAIafM6Lt_O6Of672czq",
    videoFile: podcastVideoUrl("s1-ep15.mp4?v=5"),
    status: "live",
    description:
      "Episode 15 of The Four-Color Vault, covering Chapter 15: acidic wood-pulp paper, lignin oxidation, and archival preservation science.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-16",
    number: 16,
    code: "S1 · EP 16",
    collection: "season-1",
    title: "The Counterfeit Underworld & Forensic Authentication",
    subtitle: "Chapter 16 · 1080p HD Broadcast Master",
    duration: "37m 21s",
    slug: "s1-ep16-the-counterfeit-underworld",
    driveFileId: "1459ETMzvsriS4JJK-SQJqXC013WW6Tpv",
    videoFile: podcastVideoUrl("s1-ep16.mp4?v=5"),
    status: "live",
    description:
      "Episode 16 of The Four-Color Vault, covering Chapter 16: restoration detection, forged signatures, and forensic verification.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-17",
    number: 17,
    code: "S1 · EP 17",
    collection: "season-1",
    title: "The Direct Market Coup: Newsstands to Comic Shops",
    subtitle: "Chapter 17 · 1080p HD Broadcast Master",
    duration: "41m 02s",
    slug: "s1-ep17-from-newsstand-to-direct-market",
    driveFileId: "1nsvBxrP7ZGrknHLM3MGCGSgmYnHAP5Q9",
    videoFile: podcastVideoUrl("s1-ep17.mp4?v=5"),
    status: "live",
    description:
      "Episode 17 of The Four-Color Vault, covering Chapter 17: Phil Seuling's non-returnable direct market revolution and distribution cartels.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-18",
    number: 18,
    code: "S1 · EP 18",
    collection: "season-1",
    title: "The Name as Currency: Picasso, Duchamp & Magritte",
    subtitle: "Chapter 18 · 1080p HD Broadcast Master",
    duration: "56m 08s",
    slug: "s1-ep18-the-name-as-currency",
    driveFileId: "1w4XXUpLPgThvwoXdjtmn540X5zyiob5W",
    videoFile: podcastVideoUrl("s1-ep18.mp4?v=5"),
    status: "live",
    description:
      "Episode 18 of The Four-Color Vault, covering Chapter 18: signature provenance and how modern art turned authorship into legal tender.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-19",
    number: 19,
    code: "S1 · EP 19",
    collection: "season-1",
    title: "The Surrealist Convergence: Dalí & Destino",
    subtitle: "Chapter 19 · 1080p HD Broadcast Master",
    duration: "45m 29s",
    slug: "s1-ep19-the-surrealist-convergence",
    driveFileId: "1vGfQYIJeWxVkyx0qdLYldIl7eaXaXLdw",
    videoFile: podcastVideoUrl("s1-ep19.mp4?v=5"),
    status: "live",
    description:
      "Episode 19 of The Four-Color Vault, covering Chapter 19: Salvador Dalí, Disney's Destino, and authentication lessons from the surrealist market.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-20",
    number: 20,
    code: "S1 · EP 20",
    collection: "season-1",
    title: "The Ben-Day Mirage: Lichtenstein & Chuck Close",
    subtitle: "Chapter 20 · 1080p HD Broadcast Master",
    duration: "43m 06s",
    slug: "s1-ep20-the-ben-day-mirage",
    driveFileId: "1PpHmtgWwIn1v9xfM4CSSFn7wA6AJlqh2",
    videoFile: podcastVideoUrl("s1-ep20.mp4?v=5"),
    status: "live",
    description:
      "Episode 20 of The Four-Color Vault, covering Chapter 20: appropriated comic panels, Ben-Day grids, and museum valuation arbitrage.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-21",
    number: 21,
    code: "S1 · EP 21",
    collection: "season-1",
    title: "The Pop Vitrine: Andy Warhol’s Comic Machine",
    subtitle: "Chapter 21 · 1080p HD Broadcast Master",
    duration: "46m 15s",
    slug: "s1-ep21-the-pop-vitrine-and-the-warhol-comic-machine",
    driveFileId: "1TkKOhiMn_cJtiN0H2OpEscLsVLjPr1yD",
    videoFile: podcastVideoUrl("s1-ep21.mp4?v=5"),
    status: "live",
    description:
      "Episode 21 of The Four-Color Vault, covering Chapter 21: Andy Warhol's Superman and Dick Tracy paintings and the Factory assembly line.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-22",
    number: 22,
    code: "S1 · EP 22",
    collection: "season-1",
    title: "Cosmic Pop to Subway Chalk: Peter Max & Keith Haring",
    subtitle: "Chapter 22 · 1080p HD Broadcast Master",
    duration: "41m 50s",
    slug: "s1-ep22-cosmic-pop-to-subway-chalk",
    driveFileId: "1Wep-Sd0InE_OKmiaxdgeNXBRQWwdKdYa",
    videoFile: podcastVideoUrl("s1-ep22.mp4?v=5"),
    status: "live",
    description:
      "Episode 22 of The Four-Color Vault, covering Chapter 22: how Keith Haring beat art-market dilution while Peter Max flooded supply.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-23",
    number: 23,
    code: "S1 · EP 23",
    collection: "season-1",
    title: "This Is Not the Pipe: Banksy, Action #1 & the Gift Shop",
    subtitle: "Chapter 23 · 1080p HD Broadcast Master",
    duration: "56m 31s",
    slug: "s1-ep23-this-is-not-the-pipe",
    driveFileId: "1PmS3hLfRFNvHHYbYtdvjnMivjU-KQOo8",
    videoFile: podcastVideoUrl("s1-ep23.mp4?v=5"),
    status: "live",
    description:
      "Episode 23 of The Four-Color Vault, covering Chapter 23: shredded Sotheby's art, Nicolas Cage's stolen Action #1, and institutional mythmaking.",
    tag: "1080P HD · LIVE",
  },
  {
    id: "ep-24",
    number: 24,
    code: "S1 · EP 24",
    collection: "season-1",
    title: "The Final Assertion: Measuring Comics Against Comics",
    subtitle: "Chapter 24 · Season 1 Finale · 1080p HD Broadcast Master + CTAs",
    duration: "43m 10s",
    slug: "s1-ep24-comics-to-comics-the-final-assertion",
    driveFileId: "1PmS3hLfRFNvHHYbYtdvjnMivjU-KQOo8",
    videoFile: podcastVideoUrl("s1-ep24.mp4?v=7"),
    audioFile: podcastAudioUrl("s1-ep24-comics-to-comics-the-final-assertion.m4a?v=7"),
    status: "live",
    description:
      "Marcus Vance and Dr. Elena Rostovo close Season 1 of The Architecture of Sequential Art Equities: measuring comics against comics, the six native laws, the CE70, PPiX 100, the Five-Pillar Final Assertion, and the bridge to Book Two.",
    tag: "SEASON 1 FINALE · 1080P LIVE",
  },

  // ── SEASON 2: THE NECESSITY AND INVENTION OF A PERSISTENT FINANCIAL CIVILIZATION (BOOK TWO) ──
  {
    id: "s2-prologue",
    number: 25,
    code: "S2 · PROLOGUE",
    collection: "season-2",
    title: "The $6 Million Dime: Birth of Cultural Equity",
    subtitle: "Book Two Prologue · 1080p HD Broadcast Master · The Four Market Diseases",
    duration: "59m 07s",
    slug: "s2-ep00-the-emergence-of-cultural-equity",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-prologue.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep00-the-emergence-of-cultural-equity.m4a?v=6"),
    status: "live",
    description:
      "Opening Book Two — The Necessity and Invention of a Persistent Financial Civilization: why a ten-cent 1938 Action Comics #1 became a $6 million asset, the four structural pathologies that kept the legacy comic market primitive, and the persistent financial civilization required to cure them.",
    tag: "SEASON 2 PROLOGUE · 1080P LIVE",
  },
  {
    id: "s2-ep-01",
    number: 26,
    code: "S2 · EP 01",
    collection: "season-2",
    title: "Inside the Vault: A Comic Book on a Corporate Balance Sheet",
    subtitle: "Book Two Chapter 1 · 1080p HD Broadcast Master · Economic Ontology & Custody",
    duration: "59m 50s",
    slug: "s2-ep01-what-is-a-comic-book-on-a-balance-sheet",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-ep01.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep01-what-is-a-comic-book-on-a-balance-sheet.m4a?v=6"),
    status: "live",
    description:
      "Marcus Vance and Dr. Elena Rostovo open Chapter 1 of Goyins' Book Two inside an underground climate-controlled vault: what makes a graded comic an asset on a corporate balance sheet, first sale doctrine, the artifact-IP boundary, capital adequacy, and Arrhenius paper preservation.",
    tag: "SEASON 2 PREMIERE · 1080P LIVE",
  },
  {
    id: "s2-ep-02",
    number: 27,
    code: "S2 · EP 02",
    collection: "season-2",
    title: "Nine Ages & Gravity Wells: Financial Constellation Theory",
    subtitle: "Book Two Chapter 2 · 1080p HD Broadcast Master · Survival Calendars & CE70",
    duration: "51m 48s",
    slug: "s2-ep02-the-asset-universe-nine-ages-and-constellation-theory",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-ep02.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep02-the-asset-universe-nine-ages-and-constellation-theory.m4a?v=6"),
    status: "live",
    description:
      "Redrawing the comic calendar by manufacturing and survival rather than fandom lore: the nine publishing ages, census vs. tradable float, institutional hoards, Financial Constellation Theory, and how the CE70 turns benchmark books into a single market index.",
    tag: "SEASON 2 · 1080P LIVE",
  },
  {
    id: "s2-ep-03",
    number: 28,
    code: "S2 · EP 03",
    collection: "season-2",
    title: "The 12% Graffiti Tax: Hedonic Surfaces & Matrix Pricing",
    subtitle: "Book Two Chapter 3 · 1080p HD Broadcast Master · Grade Elasticity & Thin Markets",
    duration: "55m 47s",
    slug: "s2-ep03-empirical-valuation-hedonic-surfaces-and-matrix-pricing",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-ep03.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep03-empirical-valuation-hedonic-surfaces-and-matrix-pricing.m4a?v=6"),
    status: "live",
    description:
      "Why an unverified signature acts like a 12% friction haircut, how prices curve nonlinearly near CGC 9.8, separating observed price from modeled value, and building hedonic matrix pricing for trophy books that trade once a decade.",
    tag: "SEASON 2 · 1080P LIVE",
  },
  {
    id: "s2-ep-04",
    number: 29,
    code: "S2 · EP 04",
    collection: "season-2",
    title: "Locked in the Hoard: Thin Float, Order Books & Circuit Breakers",
    subtitle: "Book Two Chapter 4 · 1080p HD Broadcast Master · Kyle's Lambda & Clearing",
    duration: "57m 25s",
    slug: "s2-ep04-scarcity-hoard-lockup-market-microstructure-and-order-books",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-ep04.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep04-scarcity-hoard-lockup-market-microstructure-and-order-books.m4a?v=6"),
    status: "live",
    description:
      "Why the census total wildly overstates the copies that can actually trade, and how The Comic Book Stock Exchange platform inside Panel Profits turns ultra-thin float into orderly prices through Kyle's lambda, Glosten-Milgrom spreads, midpoint block crosses, circuit breakers, and multilateral clearing.",
    tag: "SEASON 2 · 1080P LIVE",
  },
  {
    id: "s2-ep-05",
    number: 30,
    code: "S2 · EP 05",
    collection: "season-2",
    title: "Auction Fever & The $124 Trillion Supply Cliff",
    subtitle: "Book Two Chapter 5 · 1080p HD Broadcast Master · Prospect Theory & Estates",
    duration: "38m 36s",
    slug: "s2-ep05-human-capital-and-behavioral-finance",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-ep05.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep05-human-capital-and-behavioral-finance.m4a?v=6"),
    status: "live",
    description:
      "Marcus Vance and Dr. Elena Rostovo break down Herbert Simon's bounded rationality, Kahneman-Tversky prospect theory, the disposition effect, auction fever, dealer social trust, and the generational wealth transfer shaping the supply calendar.",
    tag: "SEASON 2 · 1080P LIVE",
  },
  {
    id: "s2-ep-06",
    number: 31,
    code: "S2 · EP 06",
    collection: "season-2",
    title: "Whispers, Rumors & Shockwaves: News and Catalyst Physics",
    subtitle: "Book Two Chapter 6 · 1080p HD Broadcast Master · Attention Decay & Overshoot",
    duration: "40m 53s",
    slug: "s2-ep06-whispers-rumors-and-shockwaves",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-ep06.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep06-whispers-rumors-and-shockwaves.m4a?v=6"),
    status: "live",
    description:
      "How a dated catalyst turns belief into price across a thinly traded market: attention attenuation, epidemic collector contagion, damped-oscillator overshoot, rumor verification logs, and measuring informational efficiency.",
    tag: "SEASON 2 · 1080P LIVE",
  },
  {
    id: "s2-ep-07",
    number: 32,
    code: "S2 · EP 07",
    collection: "season-2",
    title: "Hedging Nostalgia: Circuit Breakers, Tail Risk & The Waterfall",
    subtitle: "Book Two Chapter 7 · 1080p HD Broadcast Master · EVT Tail Risk & Clearing",
    duration: "1h 24m 11s",
    slug: "s2-ep07-hedging-nostalgia-circuit-breakers-and-tail-risk",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-ep07.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep07-hedging-nostalgia-circuit-breakers-and-tail-risk.m4a?v=6"),
    status: "live",
    description:
      "How an exchange of scarce artifacts survives market crashes: multi-tier circuit breakers, the falling-knife protocol, margin haircuts, Extreme Value Theory, Omega ratios, 1990s and 2008 stress tests, the clearinghouse default waterfall, and Kelly sizing.",
    tag: "SEASON 2 · 1080P LIVE",
  },
  {
    id: "s2-ep-08",
    number: 33,
    code: "S2 · EP 08",
    collection: "season-2",
    title: "Inside the Machine: How Twenty-Five Firms Move a Crash",
    subtitle: "Book Two Chapter 8 · 1080p HD Broadcast Master · Institutional Doctrines & Stress",
    duration: "59m 11s",
    slug: "s2-ep08-inside-the-machine-twenty-five-firms",
    driveFileId: "1ujx5sZKMpl3e2N_NZBwT4FOrXfcw3_0x",
    videoFile: podcastVideoUrl("s2-ep08.mp4?v=6"),
    audioFile: podcastAudioUrl("s2-ep08-inside-the-machine-twenty-five-firms.m4a?v=6"),
    status: "live",
    description:
      "Lifting the hood on the twenty-five institutional firms operating on The Comic Book Stock Exchange platform within Panel Profits: five functional groups, quantitative decision doctrines, syndicates and rivalries, crisis-day escalation chains, and Tier 1 capital adequacy under dual shocks.",
    tag: "SEASON 2 · 1080P LIVE",
  },

  // ── SPECIAL BROADCASTS (5 FULL 1080P SPECIALS) ───────────────────────────
  {
    id: "special-01",
    number: 34,
    code: "SPECIAL 01",
    collection: "specials",
    title: "The Dentist’s Check: Marcel Duchamp’s Hand-Drawn Currency",
    subtitle: "Tzanck Check, Conceptual Currency & Art as Legal Tender",
    duration: "43m 11s",
    slug: "how-duchamp-paid-his-dentist-with-art",
    driveFileId: "1tADj6AzSjHyIIUWdrSSbqxR1EBKj3pjn",
    status: "live",
    description:
      "In 1919 Marcel Duchamp hand-drew a bank check to settle his dentist's bill—and later bought it back for far more than face value. What the Tzanck Check reveals about scarcity, provenance, and cultural currency.",
    tag: "ART CURRENCY",
  },
  {
    id: "special-02",
    number: 35,
    code: "SPECIAL 02",
    collection: "specials",
    title: "The Ghost Draftsmen Behind Roy Lichtenstein’s $165M Empire",
    subtitle: "Uncredited Comic Draftsmen vs. The $165 Million Pop Art Market",
    duration: "42m 26s",
    slug: "the-stolen-artists-behind-roy-lichtenstein",
    driveFileId: "1fxwlgOBy02K3c5-zdw8gw0BAHdJ_HRQn",
    status: "live",
    description:
      "A forensic reckoning with the Golden and Silver Age comic illustrators—Russ Heath, Tony Abruzzo, Irv Novick, and Jack Kirby—whose panels powered Roy Lichtenstein's museum empire.",
    tag: "PROVENANCE AUDIT",
  },
  {
    id: "special-03",
    number: 36,
    code: "SPECIAL 03",
    collection: "specials",
    title: "Pulped to Six Figures: How Wartime Scrap Drives Made Grails",
    subtitle: "Supply Shock Mechanics, Paper Drives & Pre-Code Attrition",
    duration: "53m 10s",
    slug: "how-destroying-comics-created-680000-assets",
    driveFileId: "1h5sOcUju4QS8YVx7YtNo6oOTZepXhTIC",
    status: "live",
    description:
      "Tracing the exact census math of wartime scrap drives, newsstand returns, and 1950s bonfires—and why catastrophic physical destruction forged six-figure Golden Age survivors.",
    tag: "ATTRITION MATH",
  },
  {
    id: "special-04",
    number: 37,
    code: "SPECIAL 04",
    collection: "specials",
    title: "Underwriting a $3.6 Million Grail That Trades Once a Decade",
    subtitle: "Ultra-Thin Trophy Markets & Top-Pop Convexity",
    duration: "46m 34s",
    slug: "pricing-a-3-6-million-comic-book",
    driveFileId: "1PI0-Az4-5diTiAl1eZirGEeR6CydXYQC",
    status: "live",
    description:
      "How analytical desks value a single-copy pedigree grail when comparable sales occur once per decade: census concentration, elastic grade spreads, and liquidity haircuts.",
    tag: "TROPHY VALUATION",
  },
  {
    id: "special-05",
    number: 38,
    code: "SPECIAL 05",
    collection: "specials",
    title: "The Raw-to-Slab Arb: Markov Grading Odds & Margin of Safety",
    subtitle: "Replacement Cost Underwriting & CGC Census Transition Odds",
    duration: "23m 12s",
    slug: "wall-street-math-for-vintage-comics",
    driveFileId: "1__dyCuqW60WBtodQkKD9H2SQXbFiK_Xs",
    status: "live",
    description:
      "A quantitative walkthrough of raw-to-slab replacement cost underwriting, CGC census transition probabilities, and Benjamin Graham margin-of-safety thresholds applied to vintage comics.",
    tag: "QUANT UNDERWRITING",
  },
];

// The production `podcasts` bucket currently contains the verified MP4 masters
// but no separate audio objects. Reuse each master for audio-only playback so
// the audio control remains functional without inventing or silently linking to
// missing `.m4a` files. The browser reads the audio track from the MP4.
for (const episode of EPISODES) {
  if (episode.videoFile) episode.audioFile = episode.videoFile;
}

export default function PodcastsPage() {
  const previewEligibleEpisodes = EPISODES.filter(
    (ep) => ep.status !== "refreshing" && Boolean(ep.audioFile)
  );
  const [featuredEpisode, setFeaturedEpisode] = useState<Episode | null>(
    previewEligibleEpisodes[0] ?? EPISODES[0] ?? null
  );
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [selectedLockedId, setSelectedLockedId] = useState<string | null>(null);
  const [previewSurface, setPreviewSurface] = useState<"banner" | "card">("banner");
  const [playerMode, setPlayerMode] = useState<"video" | "audio">("audio");
  const [selectedCollection, setSelectedCollection] = useState<
    "latest" | "all" | PodcastCollection
  >("latest");
  const [heroShowcaseSeason, setHeroShowcaseSeason] = useState<"season-1" | "season-2">("season-1");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [previewedIds, setPreviewedIds] = useState<string[]>([]);
  const [quotaExhausted, setQuotaExhausted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [audioSnippetOffset, setAudioSnippetOffset] = useState<number>(0);
  const [previewRemainingSec, setPreviewRemainingSec] = useState<number>(
    PREVIEW_LIMIT_SECONDS
  );
  const [previewExpired, setPreviewExpired] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasSeekedInitialRef = useRef<boolean>(false);
  const previewPlayedSecRef = useRef<number>(0);
  const lastTickMsRef = useRef<number | null>(null);

  const recordPreviewUsage = (epId: string): boolean => {
    if (isUnlocked) return true;
    const current = readPersistedPreviewIds();
    if (current.includes(epId)) {
      return !quotaExhausted;
    }
    if (current.length >= MAX_FREE_PREVIEWS) {
      setPreviewedIds(current);
      setQuotaExhausted(true);
      setPreviewExpired(true);
      setActiveEpisode(null);
      return false;
    }
    const next = [...current, epId];
    persistPreviewIds(next);
    setPreviewedIds(next);
    return true;
  };

  const expirePreviewAndPromptGate = () => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    setPreviewRemainingSec(0);
    setPreviewExpired(true);
    const used = readPersistedPreviewIds();
    if (used.length >= MAX_FREE_PREVIEWS) {
      setPreviewedIds(used);
      setQuotaExhausted(true);
    }
    setSelectedLockedId(activeEpisode?.id ?? featuredEpisode?.id ?? null);
    const el = document.getElementById("podcast-gate-wall");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    const unlocked = readPersistedUnlocked();
    if (unlocked) {
      setIsUnlocked(true);
      setQuotaExhausted(false);
      setPlayerMode("video");
    }

    const usedIds = readPersistedPreviewIds();
    setPreviewedIds(usedIds);

    const pool = EPISODES.filter(
      (ep) => ep.status !== "refreshing" && Boolean(ep.audioFile)
    );
    if (!unlocked && usedIds.length >= MAX_FREE_PREVIEWS) {
      // Visitor has already used all 3 free previews across prior loads — hard-lock until mailing list sign-up
      setQuotaExhausted(true);
      setPreviewExpired(true);
      setActiveEpisode(null);
      const randomIndex = Math.floor(Math.random() * pool.length);
      setFeaturedEpisode(pool[randomIndex] ?? EPISODES[0] ?? null);
    } else {
      // Prefer an episode the visitor hasn't previewed yet
      const freshPool = pool.filter((ep) => !usedIds.includes(ep.id));
      const pickFrom = freshPool.length > 0 ? freshPool : pool;
      const randomIndex = Math.floor(Math.random() * pickFrom.length);
      setFeaturedEpisode(pickFrom[randomIndex] ?? EPISODES[0] ?? null);
    }

    // Pick a random snippet start offset between 30s and 270s for the 2-minute excerpt
    const randomStart = Math.floor(Math.random() * 240) + 30;
    setAudioSnippetOffset(randomStart);
  }, []);

  // Hard 250ms watchdog enforcing the strict 120-second (2:00) pre-gate preview cap
  useEffect(() => {
    if (isUnlocked || !activeEpisode || playerMode !== "audio" || previewExpired) {
      lastTickMsRef.current = null;
      return;
    }
    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio || audio.paused || audio.ended) {
        lastTickMsRef.current = null;
        return;
      }
      const now = Date.now();
      if (lastTickMsRef.current != null) {
        previewPlayedSecRef.current += (now - lastTickMsRef.current) / 1000;
      }
      lastTickMsRef.current = now;

      const trackElapsed = Math.max(0, audio.currentTime - audioSnippetOffset);
      const totalUsed = Math.max(trackElapsed, previewPlayedSecRef.current);
      const remaining = Math.max(0, Math.ceil(PREVIEW_LIMIT_SECONDS - totalUsed));
      setPreviewRemainingSec(remaining);

      if (
        totalUsed >= PREVIEW_LIMIT_SECONDS ||
        audio.currentTime >= audioSnippetOffset + PREVIEW_LIMIT_SECONDS
      ) {
        expirePreviewAndPromptGate();
      }
    }, 250);

    return () => {
      window.clearInterval(timer);
      lastTickMsRef.current = null;
    };
  }, [isUnlocked, activeEpisode, playerMode, previewExpired, audioSnippetOffset]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setSubmitError("Please provide a valid email address.");
      return;
    }
    if (!name.trim()) {
      setSubmitError("Please enter your name.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/leads/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "PODCAST_VAULT_UNLOCK",
          name,
          email,
          phone,
          metadata: {
            source: "gated_podcasts_vault_gdrive_30",
            podcastAlertsOptIn: true,
            newEpisodeReleaseAlerts: true,
            previewsConsumed: previewedIds.length,
          },
        }),
      });

      const data = await res.json();
      if (data.ok) {
        persistUnlocked(email);
        setIsUnlocked(true);
        setQuotaExhausted(false);
        setSelectedLockedId(null);
        setPreviewExpired(false);
        setPlayerMode("video");
      } else {
        setSubmitError(
          data.error || "Failed to unlock vault. Please try again."
        );
      }
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHoverLoadPreview = (
    ep: Episode,
    surface: "banner" | "card"
  ) => {
    if (isUnlocked || previewExpired || quotaExhausted) return;
    if (ep.id !== featuredEpisode?.id || !ep.audioFile) return;

    const allowed = recordPreviewUsage(ep.id);
    if (!allowed) return;

    setSelectedLockedId(null);
    setPlayerMode("audio");
    if (activeEpisode?.id !== ep.id) {
      hasSeekedInitialRef.current = false;
      setPreviewSurface(surface);
      setActiveEpisode(ep);
    } else if (previewSurface !== surface) {
      // Switching preview dock between banner and card without resetting the 2:00 clock
      hasSeekedInitialRef.current = false;
      setPreviewSurface(surface);
    } else if (audioRef.current && audioRef.current.paused) {
      audioRef.current.play().catch(() => {});
    }
  };

  const handlePlayEpisode = (
    ep: Episode,
    mode: "video" | "audio" = "video",
    surface: "banner" | "card" = "banner"
  ) => {
    if (ep.status === "refreshing" || (!ep.driveFileId && !ep.audioFile)) {
      return;
    }
    if (!isUnlocked) {
      if (quotaExhausted || previewExpired || ep.id !== featuredEpisode?.id || !ep.audioFile) {
        // Hard gate after 3 free previews or on any locked episode — scroll straight to the icy-blue release-list signup
        setSelectedLockedId(ep.id);
        const el = document.getElementById("podcast-gate-wall");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }
      const allowed = recordPreviewUsage(ep.id);
      if (!allowed) {
        setSelectedLockedId(ep.id);
        const el = document.getElementById("podcast-gate-wall");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }
      setSelectedLockedId(null);
      setPlayerMode("audio");
      const switching = activeEpisode?.id !== ep.id || previewSurface !== surface;
      if (switching) {
        hasSeekedInitialRef.current = false;
        setPreviewSurface(surface);
        setActiveEpisode(ep);
      } else if (audioRef.current) {
        audioRef.current.play().catch(() => {});
      }
      if (surface === "banner") {
        const playerEl = document.getElementById("podcast-active-player");
        if (playerEl) {
          playerEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
      return;
    }

    // Post-gate unlocked: full unrestricted 1080p Google Drive video broadcast (or optional audio-only)
    setPreviewSurface("banner");
    setPlayerMode(mode === "audio" && ep.audioFile ? "audio" : "video");
    setActiveEpisode(ep);
    const playerEl = document.getElementById("podcast-active-player");
    if (playerEl) {
      playerEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const applyInitialPreviewSeek = (audio: HTMLAudioElement) => {
    if (isUnlocked || hasSeekedInitialRef.current) return;
    const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
    const maxSafeStart =
      dur > PREVIEW_LIMIT_SECONDS + 10
        ? Math.floor(dur - PREVIEW_LIMIT_SECONDS - 10)
        : 0;
    const baseStart = Math.max(0, Math.min(audioSnippetOffset, maxSafeStart));
    const resumeOffset = Math.min(
      previewPlayedSecRef.current,
      PREVIEW_LIMIT_SECONDS - 1
    );
    hasSeekedInitialRef.current = true;
    if (baseStart !== audioSnippetOffset) {
      setAudioSnippetOffset(baseStart);
    }
    try {
      audio.currentTime = baseStart + resumeOffset;
    } catch {
      // retry on canplay if stream wasn't seekable yet
      hasSeekedInitialRef.current = false;
    }
  };

  const handleAudioTimeUpdate = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    if (isUnlocked) return;
    const audio = e.currentTarget;
    if (previewExpired) {
      audio.pause();
      return;
    }
    if (!hasSeekedInitialRef.current) {
      applyInitialPreviewSeek(audio);
      return;
    }
    // Clamp if user scrubbed earlier than snippet start
    if (audio.currentTime < audioSnippetOffset - 0.75) {
      audio.currentTime = audioSnippetOffset;
      return;
    }
    const elapsedInSnippet = Math.max(0, audio.currentTime - audioSnippetOffset);
    const totalUsed = Math.max(elapsedInSnippet, previewPlayedSecRef.current);
    setPreviewRemainingSec(
      Math.max(0, Math.ceil(PREVIEW_LIMIT_SECONDS - totalUsed))
    );
    if (totalUsed >= PREVIEW_LIMIT_SECONDS) {
      expirePreviewAndPromptGate();
    }
  };

  const handleAudioSeeking = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    if (isUnlocked) return;
    const audio = e.currentTarget;
    if (previewExpired) {
      audio.pause();
      return;
    }
    const windowEnd = audioSnippetOffset + PREVIEW_LIMIT_SECONDS - 0.5;
    if (audio.currentTime < audioSnippetOffset) {
      audio.currentTime = audioSnippetOffset;
    } else if (audio.currentTime > windowEnd) {
      audio.currentTime = windowEnd;
      expirePreviewAndPromptGate();
    }
  };

  const handleAudioPlay = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    if (isUnlocked) return;
    const audio = e.currentTarget;
    if (previewExpired || quotaExhausted) {
      audio.pause();
      expirePreviewAndPromptGate();
      return;
    }
    if (activeEpisode) {
      const allowed = recordPreviewUsage(activeEpisode.id);
      if (!allowed) {
        audio.pause();
        expirePreviewAndPromptGate();
        return;
      }
    }
    if (!hasSeekedInitialRef.current) {
      applyInitialPreviewSeek(audio);
    }
    lastTickMsRef.current = Date.now();
  };

  const handleAudioLoadedMetadata = (
    e: React.SyntheticEvent<HTMLAudioElement>
  ) => {
    if (isUnlocked) return;
    applyInitialPreviewSeek(e.currentTarget);
  };

  const formatCountdown = (secs: number) => {
    const clamped = Math.max(0, Math.floor(secs));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const season1Count = EPISODES.filter((e) => e.collection === "season-1").length;
  const season2Count = EPISODES.filter((e) => e.collection === "season-2").length;
  const specialsCount = EPISODES.filter((e) => e.collection === "specials").length;

  const latestByShow = (["season-1", "season-2", "specials"] as const)
    .map((col) => {
      const list = EPISODES.filter((ep) => ep.collection === col);
      return list[list.length - 1];
    })
    .filter(Boolean);

  const filteredEpisodes =
    selectedCollection === "latest"
      ? latestByShow
      : selectedCollection === "all"
      ? EPISODES
      : EPISODES.filter((ep) => ep.collection === selectedCollection);

  return (
    <div className="relative min-h-screen text-[#f8fafc] font-light selection:bg-emerald-500 selection:text-black">
      {/* High-Resolution Clean Sentinel Parallax Full-Page Background (zero baked-in corner pills) */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-95 transition-opacity duration-700"
        style={{
          backgroundImage: `url('/brand/cbse-superhero-city-sentinel-bg.jpg?v=20261126_clean')`,
        }}
      />
      <div className="fixed inset-0 pointer-events-none z-0 bg-gradient-to-b from-[#05080e]/25 via-transparent to-[#05080e]/65" />

      <div className="relative z-10">
        {/* Shared Sticky Parallax Header — 3 glowing sibling pills (Private Beta · Monograph / Book · Donate) */}
        <EditorialStickyNav currentPage="podcasts" />

        {/* Hero Header + Prominent Dual-Host Broadcast Showcase */}
        <section className="relative overflow-hidden py-6 md:py-8 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 flex">
              <div className="w-full p-6 md:p-8 rounded-2xl bg-[#060b14]/65 backdrop-blur-2xl border border-emerald-500/30 shadow-2xl shadow-black/60 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-[11px] tracking-widest uppercase backdrop-blur-md">
                    <span>◆</span> THE FOUR-COLOR VAULT // OFFICIAL VIDEO BROADCASTS
                  </div>
                  <h1 className="text-3xl md:text-4xl font-light text-white tracking-wide uppercase leading-tight drop-shadow-lg">
                    The Four-Color Vault <br />
                    <span className="text-emerald-400">
                      1080p Master Broadcasts
                    </span>
                  </h1>
                  <p className="text-slate-100 text-sm md:text-[15px] leading-relaxed font-light drop-shadow">
                    The companion video &amp; audio broadcast to{" "}
                    <strong className="text-white font-normal">
                      Gregory D. Goyins&apos;s
                    </strong>{" "}
                    two-volume treatise: Season 1 covers Book One (
                    <em>Panel Profits: The Architecture of Sequential Art Equities</em>
                    ) and Season 2 covers Book Two (
                    <em>Panel Profits: The Necessity and Invention of a Persistent Financial Civilization</em>
                    ). Hosted by{" "}
                    <strong className="text-white font-normal">
                      Marcus Vance
                    </strong>{" "}
                    and{" "}
                    <strong className="text-white font-normal">
                      Dr. Elena Rostovo
                    </strong>
                    , unpacking comic history, Goyins&apos; quantitative models,
                    and the simulated trading mechanics of{" "}
                    <strong className="text-white font-normal">
                      The Comic Book Stock Exchange
                    </strong>{" "}
                    platform inside the{" "}
                    <strong className="text-white font-normal">
                      Panel Profits
                    </strong>{" "}
                    application (100% virtual currency, zero real money at risk).
                  </p>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-emerald-500/20 text-[11px] uppercase tracking-wider text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                    <span>
                      Season 1 ({season1Count} Ch.) + Season 2 ({season2Count} Ep.) + {specialsCount} Specials
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                    <span>Native 1080p HD Masters · Live Audio-Synced Visuals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                    <span>Panel Profits App · Comic Book Stock Exchange Platform · {EPISODES.length} Shows</span>
                  </div>
                </div>
              </div>
            </div>

            {/* LARGE PROMINENT DUAL-HOST SHOWCASE: Season 1 Two-Up Portraits vs. Season 2 Studio Candids */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-center justify-between flex-wrap gap-2 px-1">
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-300">
                  {heroShowcaseSeason === "season-2"
                    ? "SEASON 2 STUDIO · BOOK TWO: THE NECESSITY AND INVENTION OF A PERSISTENT FINANCIAL CIVILIZATION"
                    : "SEASON 1 STUDIO · BOOK ONE: THE ARCHITECTURE OF SEQUENTIAL ART EQUITIES"}
                </span>
                <div className="inline-flex items-center rounded-lg border border-slate-700/80 bg-[#060b14]/80 p-0.5 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setHeroShowcaseSeason("season-1")}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      heroShowcaseSeason === "season-1"
                        ? "bg-emerald-500 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Season 1 · Hosts
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroShowcaseSeason("season-2")}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      heroShowcaseSeason === "season-2"
                        ? "bg-amber-400 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Season 2 · Studio Booth
                  </button>
                </div>
              </div>

              {heroShowcaseSeason === "season-2" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1">
                  {/* SEASON 2 CANDID 1: BROADCAST BOOTH DIALOGUE */}
                  <div className="group relative rounded-2xl overflow-hidden border border-amber-400/50 bg-[#060b14]/75 backdrop-blur-2xl shadow-2xl shadow-black/80 flex flex-col">
                    <div className="relative w-full aspect-[3/4] overflow-hidden bg-slate-950">
                      <img
                        src="/brand/season2-booth-dialogue.jpg?v=2"
                        alt="Marcus Vance and Dr. Elena Rostovo in the Season 2 broadcast booth"
                        className="w-full h-full object-cover object-center block transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="eager"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05080e] via-[#05080e]/15 to-transparent pointer-events-none" />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#05080e]/80 backdrop-blur-md border border-amber-400/55 text-[10px] font-mono uppercase tracking-widest text-amber-300">
                        SEASON 2 · LIVE IN THE BOOTH
                      </div>
                      <div className="absolute bottom-3 left-4 right-4">
                        <h2 className="text-xl md:text-2xl font-normal text-white tracking-wide uppercase drop-shadow-md">
                          At the Broadcast Desk
                        </h2>
                        <div className="text-[11px] font-mono uppercase tracking-widest text-amber-300">
                          Marcus Vance &amp; Dr. Elena Rostovo · Book Two
                        </div>
                      </div>
                    </div>
                    <div className="p-4 text-xs text-slate-200 leading-relaxed font-light border-t border-amber-400/20">
                      Season 2 takes viewers inside the broadcast booth as Marcus
                      and Dr. Rostovo debate Goyins&apos; quantitative engine&mdash;hedonic
                      pricing surfaces, hoard lockup, catalyst cascades, circuit
                      breakers, and the twenty-five institutional desks powering
                      The Comic Book Stock Exchange platform inside Panel Profits.
                    </div>
                  </div>

                  {/* SEASON 2 CANDID 2: HOLDING BOOK TWO */}
                  <div className="group relative rounded-2xl overflow-hidden border border-emerald-400/50 bg-[#060b14]/75 backdrop-blur-2xl shadow-2xl shadow-black/80 flex flex-col">
                    <div className="relative w-full aspect-[3/4] overflow-hidden bg-slate-950">
                      <img
                        src="/brand/season2-holding-book.jpg?v=2"
                        alt="Marcus Vance and Dr. Elena Rostovo holding Panel Profits Book Two"
                        className="w-full h-full object-cover object-center block transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="eager"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05080e] via-[#05080e]/15 to-transparent pointer-events-none" />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#05080e]/80 backdrop-blur-md border border-emerald-400/55 text-[10px] font-mono uppercase tracking-widest text-emerald-300">
                        SEASON 2 · COMPANION VOLUME
                      </div>
                      <div className="absolute bottom-3 left-4 right-4">
                        <h2 className="text-xl md:text-2xl font-normal text-white tracking-wide uppercase drop-shadow-md">
                          Follow Along in Book Two
                        </h2>
                        <div className="text-[11px] font-mono uppercase tracking-widest text-emerald-400">
                          The Necessity and Invention of a Persistent Financial Civilization
                        </div>
                      </div>
                    </div>
                    <div className="p-4 text-xs text-slate-200 leading-relaxed font-light border-t border-emerald-500/20">
                      Every Season 2 episode walks straight through Book
                      Two&mdash;<em>The Necessity and Invention of a Persistent Financial Civilization</em>.
                      Keep Goyins&apos; clothbound or digital edition open beside
                      the broadcast to trace every equation, archival plate, and
                      empirical case file in full detail.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1">
                  {/* MARCUS VANCE — SEASON 1 TWO-UP */}
                  <div className="group relative rounded-2xl overflow-hidden border border-sky-400/50 bg-[#060b14]/75 backdrop-blur-2xl shadow-2xl shadow-black/80 hover:border-sky-300 hover:shadow-[0_0_28px_rgba(56,189,248,0.42)] transition-all duration-300 flex flex-col">
                    <div className="relative w-full aspect-[3/4] overflow-hidden bg-slate-950">
                      <img
                        src="/brand/host-marcus-vance.jpg?v=3"
                        alt="Marcus Vance — Co-Host of The Four-Color Vault"
                        className="w-full h-full object-cover object-[44%_24%] origin-[44%_34%] scale-[1.6] block transition-transform duration-500 group-hover:scale-[1.66]"
                        loading="eager"
                      />
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,transparent_28%,rgba(5,8,14,0.88)_92%)] pointer-events-none" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05080e] via-[#05080e]/20 to-transparent pointer-events-none" />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#05080e]/80 backdrop-blur-md border border-sky-400/55 text-[10px] font-mono uppercase tracking-widest text-sky-300">
                        CO-HOST · MARKET QUANT
                      </div>
                      <div className="absolute bottom-3 left-4 right-4">
                        <h2 className="text-xl md:text-2xl font-normal text-white tracking-wide uppercase drop-shadow-md">
                          Marcus Vance
                        </h2>
                        <div className="text-[11px] font-mono uppercase tracking-widest text-sky-300">
                          Senior Desk Analyst · Medallion Renaissance · New York Office
                        </div>
                      </div>
                    </div>
                    <div className="p-4 text-xs text-slate-200 leading-relaxed font-light border-t border-sky-400/20">
                      Market Quant and Senior Desk Analyst at Medallion
                      Renaissance (New York Office), forged under mentor Jim
                      Simons&apos; secretive quantitative tradition. Decodes
                      survival math, liquidity traps, and The Comic Book Stock
                      Exchange&apos;s simulated order book inside Panel Profits
                      through real Wall Street corollaries&mdash;with zero real
                      FIAT currency at risk.
                    </div>
                  </div>

                  {/* DR. ELENA ROSTOVO — SEASON 1 TWO-UP */}
                  <div className="group relative rounded-2xl overflow-hidden border border-rose-400/50 bg-[#060b14]/75 backdrop-blur-2xl shadow-2xl shadow-black/80 hover:border-rose-300 hover:shadow-[0_0_28px_rgba(225,73,91,0.42)] transition-all duration-300 flex flex-col">
                    <div className="relative w-full aspect-[3/4] overflow-hidden bg-slate-950">
                      <img
                        src="/brand/host-elena-rostovo.jpg?v=3"
                        alt="Dr. Elena Rostovo — Co-Host of The Four-Color Vault"
                        className="w-full h-full object-cover object-[48%_20%] origin-[48%_30%] scale-[1.48] block transition-transform duration-500 group-hover:scale-[1.54]"
                        loading="eager"
                      />
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,transparent_28%,rgba(5,8,14,0.88)_92%)] pointer-events-none" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05080e] via-[#05080e]/20 to-transparent pointer-events-none" />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#05080e]/80 backdrop-blur-md border border-rose-400/55 text-[10px] font-mono uppercase tracking-widest text-rose-300">
                        CO-HOST · ART HISTORIAN &amp; CONSERVATIONIST
                      </div>
                      <div className="absolute bottom-3 left-4 right-4">
                        <h2 className="text-xl md:text-2xl font-normal text-white tracking-wide uppercase drop-shadow-md">
                          Dr. Elena Rostovo
                        </h2>
                        <div className="text-[11px] font-mono uppercase tracking-widest text-rose-300">
                          Tenured Professor of Art History · Whitfield University
                        </div>
                      </div>
                    </div>
                    <div className="p-4 text-xs text-slate-200 leading-relaxed font-light border-t border-rose-400/20">
                      Art conservationist and Tenured Professor of Art History at
                      Whitfield University&mdash;laureate of the{" "}
                      <span className="text-amber-200">
                        Alden-Kensington Prize for Archival Conservation
                      </span>{" "}
                      and the{" "}
                      <span className="text-amber-200">
                        Whitfield Luminous Chair Medal for Distinguished Teaching
                      </span>
                      . Commands museum provenance, visual lineage, paper
                      conservation chemistry, and how comic books became
                      America&apos;s indigenous modern mythology.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-6 py-8 md:py-10">
          {/* ROTATING FEATURED OPEN PREVIEW — Electric Green Rimlight (Locked Red Once 3/3 Free Previews Used) */}
          {!isUnlocked && quotaExhausted ? (
            <div className="mb-10 p-5 md:p-6 rounded-xl bg-[#16040a]/90 backdrop-blur-2xl relative overflow-hidden podcast-rim-red podcast-rim-red-selected">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="px-2.5 py-0.5 rounded text-[11px] uppercase tracking-widest font-mono font-semibold"
                      style={{
                        backgroundColor: "rgba(255, 42, 75, 0.2)",
                        color: "#ff8da1",
                        border: "1px solid rgba(255, 42, 75, 0.8)",
                      }}
                    >
                      🔒 {MAX_FREE_PREVIEWS} / {MAX_FREE_PREVIEWS} FREE PREVIEWS USED &bull; SIGN-UP REQUIRED
                    </span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-light text-white uppercase tracking-wide">
                    Free Preview Limit Reached &mdash; Join the Release List
                  </h2>
                  <p className="text-slate-200 text-xs md:text-sm font-light leading-relaxed pt-1">
                    You&apos;ve listened to all {MAX_FREE_PREVIEWS} free 2-minute previews. Sign your name and email below to receive new episode release alerts and immediately unlock unlimited full 1080p access across Season 1, Season 2, Season 3+, and all Specials.
                  </p>
                </div>

                <div className="shrink-0">
                  <button
                    onClick={() => {
                      const el = document.getElementById("podcast-gate-wall");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-5 py-2.5 rounded text-[#03101a] font-mono font-bold uppercase tracking-widest text-xs transition-all flex items-center gap-2 cursor-pointer hover:brightness-110"
                    style={{
                      background:
                        "linear-gradient(90deg, #00e5ff 0%, #00b8ff 52%, #0084ff 100%)",
                      boxShadow: "0 0 18px rgba(0, 174, 255, 0.65)",
                    }}
                  >
                    JOIN RELEASE LIST &amp; UNLOCK ALL SEASONS ↓
                  </button>
                </div>
              </div>
            </div>
          ) : featuredEpisode ? (
            <div
              onMouseEnter={() =>
                handleHoverLoadPreview(featuredEpisode, "banner")
              }
              className="mb-10 p-5 md:p-6 rounded-xl bg-[#050c12]/80 backdrop-blur-2xl relative overflow-hidden podcast-rim-green"
            >
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="px-2.5 py-0.5 rounded text-[11px] uppercase tracking-widest font-mono font-semibold"
                      style={{
                        backgroundColor: "rgba(0, 255, 102, 0.16)",
                        color: "#39ff88",
                        border: "1px solid rgba(0, 255, 102, 0.7)",
                        boxShadow: "0 0 10px rgba(0, 255, 102, 0.35)",
                      }}
                    >
                      {isUnlocked
                        ? "FEATURED FULL 1080P BROADCAST"
                        : "ROTATING 2-MINUTE OPEN PREVIEW • NO GATE"}
                    </span>
                    <span className="text-slate-300 text-xs font-mono">
                      {featuredEpisode.code}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono uppercase">
                      {isUnlocked
                        ? "ALL SEASONS UNLOCKED"
                        : `FREE PREVIEWS: ${Math.min(previewedIds.length, MAX_FREE_PREVIEWS)} / ${MAX_FREE_PREVIEWS} USED`}
                    </span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-light text-white uppercase tracking-wide">
                    {featuredEpisode.title}
                  </h2>
                  <div className="text-[#39ff88] text-xs uppercase tracking-wider">
                    {featuredEpisode.subtitle}
                  </div>
                  <p className="text-slate-200 text-xs md:text-sm font-light leading-relaxed pt-1">
                    {featuredEpisode.description}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3 shrink-0">
                  <span className="text-xs text-slate-300 font-mono">
                    {featuredEpisode.duration ? `RUNTIME: ${featuredEpisode.duration}` : "1080p HD"}
                  </span>
                  <button
                    onMouseEnter={() =>
                      handleHoverLoadPreview(featuredEpisode, "banner")
                    }
                    onClick={() =>
                      handlePlayEpisode(
                        featuredEpisode,
                        isUnlocked ? "video" : "audio",
                        "banner"
                      )
                    }
                    className="px-5 py-2.5 rounded text-slate-950 font-semibold uppercase tracking-widest text-xs transition-all flex items-center gap-2 cursor-pointer hover:brightness-110"
                    style={{
                      backgroundColor: "#00ff66",
                      boxShadow: "0 0 18px rgba(0, 255, 102, 0.65)",
                    }}
                  >
                    <span>▶</span>{" "}
                    {isUnlocked
                      ? "WATCH FULL 1080P EPISODE"
                      : "STREAM 2-MINUTE PREVIEW"}
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Active Cinema / Audio Broadcast Player */}
          <div id="podcast-active-player" className="scroll-mt-20">
            {activeEpisode && (isUnlocked || previewSurface === "banner") && (
              <div className="mb-10 p-5 md:p-6 rounded-xl bg-[#060b14]/75 border border-emerald-500/60 shadow-2xl shadow-black/80 backdrop-blur-2xl space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-emerald-400 text-xs uppercase tracking-widest font-mono">
                        {isUnlocked
                          ? "FULL 1080P MASTER UNLOCKED"
                          : "2-MINUTE EXCERPT PREVIEW (CHANGES ON LOAD)"}
                      </span>
                      <span className="text-slate-400 text-xs font-mono">
                        • {activeEpisode.code}
                      </span>
                      <span className="text-cyan-300 text-xs font-mono">
                        {activeEpisode.duration ? `• ${activeEpisode.duration}` : "• 1080p HD"}
                      </span>
                    </div>
                    <h3 className="text-xl font-normal text-white uppercase tracking-wide mt-1">
                      {activeEpisode.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {activeEpisode.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {isUnlocked && (
                      <>
                        <button
                          onClick={() => setPlayerMode("video")}
                          className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                            playerMode === "video"
                              ? "bg-emerald-500 text-slate-950 border-emerald-400 font-semibold"
                              : "bg-slate-900/70 text-slate-300 border-slate-700 hover:border-emerald-500/50"
                          }`}
                        >
                          1080p Video
                        </button>
                        {activeEpisode.audioFile && (
                          <button
                            onClick={() => setPlayerMode("audio")}
                            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                              playerMode === "audio"
                                ? "bg-emerald-500 text-slate-950 border-emerald-400 font-semibold"
                                : "bg-slate-900/70 text-slate-300 border-slate-700 hover:border-emerald-500/50"
                            }`}
                          >
                            Audio Only
                          </button>
                        )}
                        <a
                          href={driveViewUrl(activeEpisode.driveFileId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider bg-slate-900/70 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/20 transition-colors"
                        >
                          Open in Drive ↗
                        </a>
                        <a
                          href={driveDownloadUrl(activeEpisode.driveFileId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/20 transition-colors"
                        >
                          ⬇ MP4
                        </a>
                      </>
                    )}
                    <button
                      onClick={() => setActiveEpisode(null)}
                      className="px-2.5 py-1.5 rounded text-xs font-mono uppercase bg-slate-900/70 text-slate-400 hover:text-white border border-slate-700 cursor-pointer"
                      aria-label="Close player"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {isUnlocked && playerMode === "video" ? (
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-emerald-500/30 bg-black shadow-2xl">
                    {activeEpisode.videoFile ? (
                      <video
                        key={activeEpisode.videoFile}
                        src={activeEpisode.videoFile}
                        title={activeEpisode.title}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-full bg-black"
                      />
                    ) : (
                      <iframe
                        key={activeEpisode.driveFileId}
                        src={drivePreviewUrl(activeEpisode.driveFileId)}
                        title={activeEpisode.title}
                        allow="autoplay; fullscreen"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    )}
                  </div>
                ) : activeEpisode.audioFile ? (
                  <div
                    className="p-4 rounded-xl bg-black/75 space-y-3 transition-all"
                    style={
                      !isUnlocked && previewExpired
                        ? {
                            border: "2px solid #ff4d6a",
                            boxShadow:
                              "0 0 0 1px rgba(255, 180, 194, 0.5), 0 0 3px #ffd6de, 0 0 9px #ff1e42, inset 0 0 5px rgba(255, 24, 62, 0.55)",
                          }
                        : {
                            border: "2px solid #8affb8",
                            boxShadow:
                              "0 0 0 1px #d9ffe8, 0 0 3px #ffffff, 0 0 7px #5cff9a, 0 0 13px #00ff66, inset 0 0 0 1px rgba(232, 255, 241, 0.8), inset 0 0 6px rgba(0, 255, 102, 0.8)",
                          }
                    }
                  >
                    {!isUnlocked && previewExpired ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
                        <div>
                          <div className="text-xs font-mono font-bold uppercase tracking-wider text-red-400">
                            🔒 2:00 Preview Limit Reached
                          </div>
                          <p className="text-xs text-slate-200 mt-0.5">
                            Enter your details below to unlock all{" "}
                            {EPISODES.length} full 1080p HD Google Drive video
                            broadcasts, Season 2, and all {specialsCount}{" "}
                            Specials.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            const el =
                              document.getElementById("podcast-gate-wall");
                            if (el) el.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="px-4 py-2 rounded text-xs font-mono font-bold uppercase tracking-wider text-white bg-red-600 hover:bg-red-500 border border-red-400 shrink-0 cursor-pointer"
                        >
                          Unlock Full Archive ↓
                        </button>
                      </div>
                    ) : (
                      <>
                        {!isUnlocked && (
                          <div className="flex items-center justify-between gap-3 text-[11px] font-mono uppercase tracking-wider">
                            <span className="text-[#39ff88] font-semibold">
                              2-Minute Randomized Excerpt Active
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-[#00ff66]/60 text-[#39ff88] font-bold">
                              TIME LEFT: {formatCountdown(previewRemainingSec)}
                            </span>
                          </div>
                        )}
                        <audio
                          ref={audioRef}
                          key={`${activeEpisode.audioFile}-${audioSnippetOffset}-banner`}
                          controls
                          autoPlay
                          preload="metadata"
                          src={activeEpisode.audioFile}
                          onLoadedMetadata={handleAudioLoadedMetadata}
                          onCanPlay={(e) =>
                            applyInitialPreviewSeek(e.currentTarget)
                          }
                          onPlay={handleAudioPlay}
                          onSeeking={handleAudioSeeking}
                          onTimeUpdate={handleAudioTimeUpdate}
                          className="w-full rounded-lg bg-black/40"
                        />
                        {!isUnlocked && (
                          <div className="space-y-1.5">
                            <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                              <div
                                className="h-full transition-all duration-300"
                                style={{
                                  width: `${Math.max(
                                    0,
                                    Math.min(
                                      100,
                                      (previewRemainingSec /
                                        PREVIEW_LIMIT_SECONDS) *
                                        100
                                    )
                                  )}%`,
                                  backgroundColor:
                                    previewRemainingSec <= 20
                                      ? "#ff2a4b"
                                      : "#00ff66",
                                  boxShadow:
                                    previewRemainingSec <= 20
                                      ? "0 0 8px #ff2a4b"
                                      : "0 0 8px #00ff66",
                                }}
                              />
                            </div>
                            <p className="text-[11px] text-emerald-300/85 font-mono">
                              Strict 2:00 randomized preview window • Submit
                              your contact info below to unlock all{" "}
                              {EPISODES.length} full 1080p HD video broadcasts,
                              Season 2, and all {specialsCount} Specials.
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* GATED ACCESS & FULL GOOGLE DRIVE MASTER ARCHIVE WALL — Electric Icy Blue */}
          {!isUnlocked ? (
            <div
              id="podcast-gate-wall"
              className="mb-14 rounded-2xl bg-[#040d18]/85 backdrop-blur-2xl p-8 md:p-10 relative overflow-hidden unlock-rim-ice"
            >
              <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-mono font-semibold tracking-widest uppercase"
                  style={{
                    backgroundColor: "rgba(0, 184, 255, 0.16)",
                    color: "#38e2ff",
                    border: "1px solid rgba(0, 200, 255, 0.75)",
                    boxShadow: "0 0 10px rgba(0, 174, 255, 0.45)",
                  }}
                >
                  <span>🔒</span> NEW EPISODE RELEASE LIST &bull; ALL SEASONS &amp; SPECIALS
                </div>
                <h2 className="text-2xl sm:text-3xl font-light text-white tracking-wide uppercase">
                  Join the Listener List &amp; Unlock Every Season
                </h2>
                <p className="text-cyan-100/85 font-light text-xs sm:text-sm leading-relaxed">
                  After {MAX_FREE_PREVIEWS} free 2-minute previews, sign your name and email for new episode release alerts to immediately unlock unlimited full 1080p HD streaming across Season 1 ({season1Count} episodes), Season 2, Season 3+, and all {specialsCount} Specials.
                </p>

                <form
                  onSubmit={handleUnlock}
                  className="space-y-3.5 pt-2 text-left max-w-md mx-auto"
                >
                  {submitError && (
                    <div className="p-3 rounded bg-red-950/60 border border-red-500/50 text-red-300 text-xs uppercase tracking-wider">
                      {submitError}
                    </div>
                  )}
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cyan-100/80 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Marcus Vance"
                      className="w-full px-4 py-2 rounded bg-[#040c18]/80 backdrop-blur-md border border-cyan-400/30 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#38f6ff] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cyan-100/80 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="marcus@comicbookstockexchange.com"
                      className="w-full px-4 py-2 rounded bg-[#040c18]/80 backdrop-blur-md border border-cyan-400/30 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#38f6ff] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cyan-100/80 mb-1">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-4 py-2 rounded bg-[#040c18]/80 backdrop-blur-md border border-cyan-400/30 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#38f6ff] transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-6 rounded text-[#03101a] font-mono font-bold uppercase tracking-widest text-xs transition-all hover:brightness-110 disabled:opacity-50 mt-1 cursor-pointer"
                    style={{
                      background:
                        "linear-gradient(90deg, #00e5ff 0%, #00b8ff 52%, #0084ff 100%)",
                      boxShadow: "0 0 18px rgba(0, 174, 255, 0.65)",
                    }}
                  >
                    {isSubmitting
                      ? "UNLOCKING ALL SEASONS..."
                      : "JOIN RELEASE LIST & UNLOCK ALL SEASONS"}
                  </button>
                  <p className="text-center text-[10px] text-cyan-200/70 tracking-wider uppercase">
                    New episode release alerts only &bull; Instant unrestricted access to Season 1, Season 2, Season 3+ &amp; Specials.
                  </p>
                </form>
              </div>
            </div>
          ) : (
            <div className="mb-10 p-5 rounded-xl bg-[#060b14]/55 backdrop-blur-2xl border border-emerald-500/50 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
                <div>
                  <div className="text-xs uppercase tracking-wider text-emerald-300 font-medium">
                    Vault Unlocked &bull; All {EPISODES.length} Full 1080p Video
                    Masters Ready
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Stream any episode below directly in-page or browse the
                    complete Google Drive master archive folder.
                  </div>
                </div>
              </div>
              <a
                href={DRIVE_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium uppercase tracking-wider text-xs transition-colors flex items-center gap-1.5 shrink-0 shadow-lg"
              >
                <span>↗</span> OPEN FULL DRIVE ARCHIVE ({EPISODES.length} MP4s)
              </a>
            </div>
          )}

          {/* Episode Catalog Grid */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-emerald-500/20">
              <h2 className="text-xs uppercase tracking-widest text-slate-300">
                Master Broadcast Catalog ({filteredEpisodes.length} of{" "}
                {EPISODES.length} Episodes)
              </h2>

              <div className="flex items-center gap-2 flex-wrap">
                {(
                  [
                    { key: "latest", label: `Latest by Show (${latestByShow.length})` },
                    { key: "season-1", label: `Season 1 (${season1Count})` },
                    { key: "season-2", label: `Season 2 (${season2Count})` },
                    { key: "specials", label: `Specials (${specialsCount})` },
                    { key: "all", label: `Full Archive (${EPISODES.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setSelectedCollection(tab.key);
                      if (tab.key === "season-2") setHeroShowcaseSeason("season-2");
                      else if (tab.key === "season-1") setHeroShowcaseSeason("season-1");
                    }}
                    className={`px-3 py-1 rounded text-[11px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                      selectedCollection === tab.key
                        ? "bg-emerald-500 text-slate-950 border-emerald-400 font-semibold"
                        : "bg-[#060b14]/60 text-slate-300 border-slate-700/80 hover:border-emerald-500/50 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEpisodes.length === 0 ? (
              <div className="p-8 rounded-xl border border-emerald-500/30 bg-[#060b14]/70 text-center space-y-2">
                <div className="text-xs font-mono uppercase tracking-widest text-emerald-400">
                  NEW BROADCAST SEASON IN PRODUCTION
                </div>
                <p className="text-sm text-slate-300 font-light max-w-xl mx-auto">
                  All previous broadcasts have been archived. Fresh episodes of The Four-Color Vault are currently being recorded from ground zero.
                </p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEpisodes.map((ep) => {
                const isRefreshing = ep.status === "refreshing";
                const isThisFeatured =
                  !isRefreshing && !quotaExhausted && ep.id === featuredEpisode?.id;
                const isThisActive = activeEpisode?.id === ep.id;
                const isThisLocked =
                  !isRefreshing && !isUnlocked && (quotaExhausted || !isThisFeatured);
                const isSelectedLocked = isThisLocked && selectedLockedId === ep.id;
                const showInlineCardStream =
                  !isRefreshing &&
                  !isUnlocked &&
                  !quotaExhausted &&
                  isThisFeatured &&
                  isThisActive &&
                  previewSurface === "card" &&
                  Boolean(ep.audioFile);

                const rimClass = isRefreshing
                  ? "border border-amber-500/45 bg-[#0c0a05]/70"
                  : isThisFeatured
                  ? "podcast-rim-green bg-[#04140c]/70"
                  : isSelectedLocked
                  ? "podcast-rim-red podcast-rim-red-selected"
                  : isThisLocked
                  ? "podcast-rim-red bg-[#060b14]/60"
                  : isThisActive
                  ? "podcast-rim-green bg-[#04140c]/65"
                  : "podcast-rim-unlocked bg-[#060b14]/55";

                return (
                  <div
                    key={ep.id}
                    onMouseEnter={
                      isThisFeatured && !isUnlocked
                        ? () => handleHoverLoadPreview(ep, "card")
                        : undefined
                    }
                    onClick={() =>
                      !isRefreshing &&
                      handlePlayEpisode(
                        ep,
                        isUnlocked ? "video" : "audio",
                        isThisFeatured && !isUnlocked ? "card" : "banner"
                      )
                    }
                    className={`group p-5 rounded-lg backdrop-blur-xl flex flex-col justify-between ${
                      isRefreshing ? "cursor-default" : "cursor-pointer"
                    } ${rimClass}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-slate-400">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`font-mono transition-colors ${
                              isThisFeatured
                                ? "text-[#39ff88] font-semibold"
                                : isSelectedLocked
                                ? "text-red-400 font-semibold"
                                : isThisLocked
                                ? "text-emerald-400 group-hover:text-red-400 group-hover:font-semibold"
                                : "text-emerald-400"
                            }`}
                          >
                            {ep.code}
                          </span>
                          {isThisFeatured && (
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold"
                              style={{
                                backgroundColor: "rgba(0, 255, 102, 0.18)",
                                color: "#39ff88",
                                border: "1px solid rgba(0, 255, 102, 0.65)",
                              }}
                            >
                              2-MIN FREE PREVIEW
                            </span>
                          )}
                          {isSelectedLocked && (
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold"
                              style={{
                                backgroundColor: "rgba(255, 42, 75, 0.2)",
                                color: "#ff6b81",
                                border: "1px solid rgba(255, 42, 75, 0.7)",
                              }}
                            >
                              🔒 SUBMIT ABOVE TO UNLOCK
                            </span>
                          )}
                          {isThisActive && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px]">
                              NOW PLAYING
                            </span>
                          )}
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-900/60 backdrop-blur-md border border-slate-800 text-slate-300 shrink-0">
                          {ep.tag}
                        </span>
                      </div>
                      <h3
                        className={`text-base font-normal text-white uppercase tracking-wide transition-colors ${
                          isThisFeatured
                            ? "group-hover:text-[#39ff88]"
                            : isThisLocked
                            ? "group-hover:text-red-300"
                            : "group-hover:text-emerald-300"
                        }`}
                      >
                        {ep.title}
                      </h3>
                      <div
                        className={`text-xs font-light tracking-wide transition-colors ${
                          isThisFeatured
                            ? "text-[#39ff88]"
                            : isSelectedLocked
                            ? "text-red-400"
                            : isThisLocked
                            ? "text-emerald-400 group-hover:text-red-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {ep.subtitle}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed font-light line-clamp-3 pt-1">
                        {ep.description}
                      </p>

                      {showInlineCardStream && ep.audioFile && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-3 p-3 rounded-lg bg-black/70 border border-[#00ff66]/70 space-y-2"
                          style={{
                            boxShadow:
                              "0 0 14px rgba(0, 255, 102, 0.35), inset 0 0 8px rgba(0, 255, 102, 0.14)",
                          }}
                        >
                          {previewExpired ? (
                            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                              <span className="text-red-400 font-bold uppercase">
                                🔒 2:00 Preview Ended
                              </span>
                              <button
                                onClick={() => {
                                  const el =
                                    document.getElementById("podcast-gate-wall");
                                  if (el)
                                    el.scrollIntoView({ behavior: "smooth" });
                                }}
                                className="px-2.5 py-1 rounded text-[#03101a] font-bold uppercase cursor-pointer"
                                style={{
                                  background:
                                    "linear-gradient(90deg, #7df9ff 0%, #00e5ff 100%)",
                                }}
                              >
                                Unlock Full Archive ↑
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider">
                                <span className="text-[#39ff88] font-semibold">
                                  2-Min Preview Loaded
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-emerald-950/80 border border-[#00ff66]/60 text-[#39ff88] font-bold">
                                  TIME LEFT: {formatCountdown(previewRemainingSec)}
                                </span>
                              </div>
                              <audio
                                ref={audioRef}
                                key={`${ep.audioFile}-${audioSnippetOffset}-card`}
                                controls
                                autoPlay
                                preload="metadata"
                                src={ep.audioFile}
                                onLoadedMetadata={handleAudioLoadedMetadata}
                                onCanPlay={(e) =>
                                  applyInitialPreviewSeek(e.currentTarget)
                                }
                                onPlay={handleAudioPlay}
                                onSeeking={handleAudioSeeking}
                                onTimeUpdate={handleAudioTimeUpdate}
                                className="w-full h-9 rounded bg-black/40"
                              />
                              <div className="w-full h-1 rounded-full bg-slate-900 overflow-hidden">
                                <div
                                  className="h-full transition-all duration-300"
                                  style={{
                                    width: `${Math.max(
                                      0,
                                      Math.min(
                                        100,
                                        (previewRemainingSec /
                                          PREVIEW_LIMIT_SECONDS) *
                                          100
                                      )
                                    )}%`,
                                    backgroundColor:
                                      previewRemainingSec <= 20
                                        ? "#ff2a4b"
                                        : "#00ff66",
                                    boxShadow:
                                      previewRemainingSec <= 20
                                        ? "0 0 8px #ff2a4b"
                                        : "0 0 8px #00ff66",
                                  }}
                                />
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs text-slate-400 font-mono">
                        {isRefreshing
                          ? "Master Audio Updating · 1080p Pending"
                          : ep.duration ? `${ep.duration} · 1080p HD` : "1080p HD"}
                      </span>

                      <div className="flex items-center gap-2">
                        {isRefreshing ? (
                          <span className="px-3 py-1.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/45 text-[11px] font-mono uppercase tracking-wider">
                            ↻ UPDATING MASTER
                          </span>
                        ) : (
                          <>
                            {ep.audioFile && isUnlocked && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePlayEpisode(ep, "audio", "banner");
                                }}
                                className="px-2.5 py-1.5 rounded bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-mono uppercase tracking-wider transition-all cursor-pointer"
                              >
                                Audio
                              </button>
                            )}
                            <button
                              onMouseEnter={
                                isThisFeatured && !isUnlocked
                                  ? () => handleHoverLoadPreview(ep, "card")
                                  : undefined
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePlayEpisode(
                                  ep,
                                  isUnlocked ? "video" : "audio",
                                  isThisFeatured && !isUnlocked ? "card" : "banner"
                                );
                              }}
                              className={`px-3.5 py-1.5 rounded text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                                isThisFeatured
                                  ? "text-slate-950 font-semibold"
                                  : isThisLocked
                                  ? "bg-red-500/20 group-hover:bg-red-500/35 hover:bg-red-500 text-red-300 hover:text-white border border-red-500/60"
                                  : "bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-black border border-emerald-500/40"
                              }`}
                              style={
                                isThisFeatured
                                  ? {
                                      backgroundColor: "#00ff66",
                                      boxShadow: "0 0 14px rgba(0, 255, 102, 0.55)",
                                    }
                                  : undefined
                              }
                            >
                              <span>{isThisLocked ? "🔒" : "▶"}</span>{" "}
                              {isUnlocked
                                ? "WATCH 1080P"
                                : isThisFeatured
                                ? "2-MIN PREVIEW"
                                : "UNLOCK 1080P"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
        </main>

        {/* Manuscript-Driven Season 1 Roadmap & Episode Alerts Signup */}
        <PodcastRoadmapAndSignup />

        {/* Footer */}
        <footer className="mt-20 mb-10 max-w-xl mx-auto px-6 py-4 rounded-xl border border-emerald-500/20 bg-[#060b14]/50 backdrop-blur-xl text-center text-xs uppercase tracking-widest text-slate-300 shadow-2xl">
          <p className="mb-1 text-slate-200">
            Comic Book Stock Exchange • Sequential Art Equities
          </p>
          <p className="text-slate-400 text-[10px]">
            Actuarial Ledger • Zero Corporate Kickbacks
          </p>
        </footer>
      </div>
    </div>
  );
}
