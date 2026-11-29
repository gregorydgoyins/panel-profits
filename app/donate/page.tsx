"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
  Radio,
} from "lucide-react";
import EditorialStickyNav from "@/components/navigation/EditorialStickyNav";

interface CharityPillar {
  id: string;
  centsLabel: string;
  percentLabel: string;
  badge: string;
  name: string;
  legalStatus: string;
  headline: string;
  mission: string;
  whyItMatters: string;
  directUrl: string;
  directCta: string;
  img: string;
  imgAlt: string;
  accentText: string;
  accentBorder: string;
  accentBg: string;
}

const CHARITY_PILLARS: CharityPillar[] = [
  {
    id: "hero-initiative",
    centsLabel: "20¢ of Every $1",
    percentLabel: "20% Allocation",
    badge: "Pillar 01 • Creator Safety Net",
    name: "The Hero Initiative",
    legalStatus: "Federally Recognized 501(c)(3) Nonprofit Charity",
    headline: "Emergency Medical, Financial & Quality-of-Life Aid for Comic Book Creators",
    mission:
      "Chartered in 2000 as the first federally recognized 501(c)(3) charity dedicated exclusively to comic book creators, The Hero Initiative builds a vital financial safety net for the writers, pencillers, inkers, colorists, and letterers whose work created sequential art.",
    whyItMatters:
      "Generations of Golden, Silver, and Bronze Age masters worked under work-for-hire contracts with zero royalties, zero health insurance, and zero pensions. When medical crises, surgeries, or emergency housing costs hit, The Hero Initiative steps in directly so the artists who built this medium are never forgotten.",
    directUrl: "https://www.heroinitiative.org/",
    directCta: "Give Directly at HeroInitiative.org",
    img: "/images/fig05_kirby_ditko_portraits.jpg",
    imgAlt: "Archival portraits of comic book creators Jack Kirby and Steve Ditko",
    accentText: "text-[#ffd147]",
    accentBorder: "border-[#ffd147]/45",
    accentBg: "bg-amber-950/55",
  },
  {
    id: "binc-foundation",
    centsLabel: "15¢ of Every $1",
    percentLabel: "15% Allocation",
    badge: "Pillar 02 • Local Comic Shops & Booksellers",
    name: "Book Industry Charitable (Binc) Foundation",
    legalStatus: "501(c)(3) Nonprofit • Brick-and-Mortar Emergency Relief",
    headline: "Emergency Hardship & Medical Assistance for Comic Shop Owners & Employees",
    mission:
      "The only 501(c)(3) nonprofit organization in America dedicated specifically to assisting independent bookstore and comic shop owners and employees facing unforeseen financial emergencies, serious medical crises, natural disasters, or severe personal hardship.",
    whyItMatters:
      "Independent neighborhood comic book stores are the living street-level heart of sequential art culture. When illness, flood, fire, or unexpected crisis strikes a comic shop owner or staff member, Binc delivers confidential emergency financial grants that keep families housed and local shops open.",
    directUrl: "https://bincfoundation.org/how-can-i-support/",
    directCta: "One-Time or Monthly Gift at BincFoundation.org",
    img: "/media/newsdesk-poster.jpg",
    imgAlt: "Independent comic shop and archival bookseller preservation",
    accentText: "text-[#38f6ff]",
    accentBorder: "border-[#38f6ff]/45",
    accentBg: "bg-cyan-950/55",
  },
  {
    id: "cbldf",
    centsLabel: "15¢ of Every $1",
    percentLabel: "15% Allocation",
    badge: "Pillar 03 • First Amendment Defense",
    name: "Comic Book Legal Defense Fund (CBLDF)",
    legalStatus: "501(c)(3) Nonprofit • Free Expression & Legal Aid",
    headline: "Legal Aid & First Amendment Defense for Retailers, Creators & Libraries",
    mission:
      "Founded in 1986 as a 501(c)(3) nonprofit organization, the Comic Book Legal Defense Fund provides urgent legal aid, expert First Amendment defense, and educational resources to protect comic book retailers, creators, educators, and libraries facing censorship or legal challenges.",
    whyItMatters:
      "From the 1954 Senate comic hearings to modern book challenges across schools, libraries, and independent shops, sequential art exists only when freedom of expression is defended. CBLDF ensures no retailer, librarian, or creator stands alone when challenged.",
    directUrl: "https://cbldf.org/",
    directCta: "Support First Amendment Defense at CBLDF.org",
    img: "/images/fig09_crime_suspenstories_22.jpg",
    imgAlt: "Archival 1954 Crime SuspenStories #22 cover symbolizing comic book First Amendment history",
    accentText: "text-emerald-300",
    accentBorder: "border-emerald-400/45",
    accentBg: "bg-emerald-950/55",
  },
];

function formatUsd(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function DonatePage() {
  const [selectedAmount, setSelectedAmount] = useState("$50");
  const [customAmount, setCustomAmount] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isStoreOrSponsor, setIsStoreOrSponsor] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      setCheckoutSuccess(true);
    }
  }, []);

  const numericAmount = useMemo(() => {
    if (customAmount.trim()) {
      const parsed = parseFloat(customAmount.replace(/[^0-9.]/g, ""));
      if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    }
    const preset = parseFloat(selectedAmount.replace(/[^0-9.]/g, ""));
    return !Number.isNaN(preset) && preset > 0 ? preset : 50;
  }, [customAmount, selectedAmount]);

  const split = useMemo(() => {
    const hero = numericAmount * 0.2;
    const binc = numericAmount * 0.15;
    const cbldf = numericAmount * 0.15;
    const scholarship = numericAmount * 0.5;
    return { hero, binc, cbldf, scholarship, charitiesTotal: hero + binc + cbldf };
  }, [numericAmount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const finalAmount = customAmount ? `$${customAmount}` : selectedAmount;

    try {
      const res = await fetch("/api/checkout/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "DONATION_SPONSOR",
          name,
          email,
          organization: isStoreOrSponsor ? storeName : undefined,
          format: isStoreOrSponsor
            ? `Comic Shop / Episode Sponsor Pledge (${storeName || "Patron"}) — 50% Charity Split`
            : "Scholarship & 50¢-Per-Dollar Creator/Retailer/CBLDF Pledge",
          price: finalAmount,
          message: `${isStoreOrSponsor ? `[Store/Sponsor: ${storeName}] ` : ""}${message}`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to initiate secure checkout.");
      }

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      setSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An error occurred. Please try again.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen text-[#e0e6ed] font-sans antialiased selection:bg-[#c5a059] selection:text-black">
      {/* High-Resolution Full-Page Background */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-95 transition-opacity duration-700"
        style={{
          backgroundImage: `url('/brand/cbse-donate-temple-bg.jpg?v=20261124')`,
        }}
      />
      {/* Rich atmospheric vignette */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-gradient-to-b from-[#070b14]/55 via-[#070b14]/25 to-[#070b14]/85" />

      {/* Main interactive container */}
      <div className="relative z-10">
        {/* Shared Sticky Parallax Header */}
        <EditorialStickyNav currentPage="donate" />

        {/* GLASSY HERO HEADER & PLEDGE GATE */}
        <header className="relative pt-14 md:pt-16 pb-12 px-6 max-w-6xl mx-auto text-center">
          <div className="p-7 sm:p-10 md:p-12 rounded-3xl bg-[#060b14]/65 backdrop-blur-2xl border border-[#c5a059]/35 shadow-2xl shadow-black/85 space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/45 text-[#f3d893] text-xs font-mono tracking-widest uppercase">
              <span className="inline-block w-2 h-2 rounded-full bg-[#ffd147] animate-pulse" />
              50¢ of Every Dollar Supports Sequential Art&apos;s Three 501(c)(3) Nonprofits
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white leading-tight drop-shadow-lg">
              KEEP THE SCHOLARSHIP INDEPENDENT.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffe299] via-[#c5a059] to-[#e7c87d]">
                BACK CREATORS, SHOPS &amp; FREE SPEECH.
              </span>
            </h1>

            <p className="text-base md:text-xl text-slate-100/90 font-serif max-w-3xl mx-auto leading-relaxed drop-shadow">
              Panel Profits accepts zero corporate money from grading companies, zero auction-house
              kickbacks, and zero paid dealer hype. When you contribute to our Scholarship &amp;
              Community Fund,{" "}
              <strong className="text-[#ffe066]">
                50¢ of every dollar goes directly toward supporting the creators who draw comics,
                the independent shops that sell them, and the legal defenders who keep them uncensored
              </strong>
              —while{" "}
              <strong className="text-white">50¢</strong> keeps our open research, podcasts, and
              financial literacy tools independent and ad-free.
            </p>

            {/* Visual Per-Dollar Allocation Bar */}
            <div className="max-w-4xl mx-auto rounded-2xl bg-[#040914]/85 border border-white/15 p-4 sm:p-5 text-left space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono uppercase tracking-wider">
                <span className="text-[#ffe066] font-bold">
                  Every $1.00 Pledged — Exact Stewardship Split
                </span>
                <span className="text-cyan-200/80">
                  50¢ Charity Grant Pool (20¢ + 15¢ + 15¢) • 50¢ Open Scholarship
                </span>
              </div>

              {/* Segmented Progress Bar */}
              <div className="h-3.5 w-full rounded-full overflow-hidden flex border border-white/15 bg-black/50">
                <div
                  className="h-full bg-gradient-to-r from-[#ffd147] to-[#e0a82e]"
                  style={{ width: "20%" }}
                  title="20¢ — The Hero Initiative"
                />
                <div
                  className="h-full bg-gradient-to-r from-[#38f6ff] to-[#00a8e8]"
                  style={{ width: "15%" }}
                  title="15¢ — Binc Foundation"
                />
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600"
                  style={{ width: "15%" }}
                  title="15¢ — Comic Book Legal Defense Fund (CBLDF)"
                />
                <div
                  className="h-full bg-gradient-to-r from-[#c5a059]/80 to-slate-600"
                  style={{ width: "50%" }}
                  title="50¢ — Independent Scholarship, Podcasts & Open Tools"
                />
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1 text-xs">
                <div className="rounded-lg bg-amber-950/40 border border-[#ffd147]/35 p-2.5">
                  <div className="font-mono font-bold text-[#ffd147]">20¢ • Hero Initiative</div>
                  <div className="text-[11px] text-slate-200/85 mt-0.5">
                    Creator medical &amp; emergency aid
                  </div>
                </div>
                <div className="rounded-lg bg-cyan-950/40 border border-[#38f6ff]/35 p-2.5">
                  <div className="font-mono font-bold text-[#38f6ff]">15¢ • Binc Foundation</div>
                  <div className="text-[11px] text-slate-200/85 mt-0.5">
                    Comic shop &amp; bookseller relief
                  </div>
                </div>
                <div className="rounded-lg bg-emerald-950/40 border border-emerald-400/35 p-2.5">
                  <div className="font-mono font-bold text-emerald-300">15¢ • CBLDF</div>
                  <div className="text-[11px] text-slate-200/85 mt-0.5">
                    First Amendment &amp; anti-censorship
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900/75 border border-[#c5a059]/35 p-2.5">
                  <div className="font-mono font-bold text-[#e7c87d]">50¢ • Open Scholarship</div>
                  <div className="text-[11px] text-slate-200/85 mt-0.5">
                    Research, podcasts &amp; free tools
                  </div>
                </div>
              </div>
            </div>

            {/* Donation & Sponsor Form Card — Electric Icy Blue Unlock Gate */}
            <div className="max-w-xl mx-auto bg-[#040d18]/90 backdrop-blur-2xl rounded-2xl p-6 sm:p-8 relative overflow-hidden text-left unlock-rim-ice">
              {checkoutSuccess || submitted ? (
                <div className="relative z-10 text-center py-8 space-y-4">
                  <CheckCircle2 className="w-16 h-16 text-[#38f6ff] mx-auto animate-bounce" />
                  <h3 className="text-2xl font-serif font-bold text-white">
                    Thank You for Backing Comic Culture &amp; Independent Research
                  </h3>
                  <p className="text-sm text-white/85 leading-relaxed font-sans">
                    Your pledge has been recorded. Fifty cents of every dollar you contributed is
                    earmarked for our quarterly grant disbursements to{" "}
                    <strong className="text-[#ffd147]">The Hero Initiative (20¢)</strong>, the{" "}
                    <strong className="text-[#38f6ff]">Binc Foundation (15¢)</strong>, and the{" "}
                    <strong className="text-emerald-300">
                      Comic Book Legal Defense Fund (15¢)
                    </strong>
                    , while 50¢ sustains open Panel Profits scholarship.
                  </p>
                  <div className="p-4 bg-[#38f6ff]/10 border border-[#38f6ff]/40 rounded-lg font-mono text-xs text-[#a5f3fc]">
                    A pledge confirmation and allocation summary has been logged for{" "}
                    <strong>{email || "your account"}</strong>.
                  </div>
                </div>
              ) : (
                <div className="relative z-10">
                  <div className="mb-5">
                    <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                      <HeartHandshake className="w-5 h-5 text-[#38f6ff]" />
                      Make a Scholarship &amp; Charity-Split Pledge
                    </h3>
                    <p className="text-xs text-cyan-100/75 font-sans mt-1">
                      Contribute as a reader/listener or sponsor an upcoming podcast episode on
                      behalf of your local comic book shop.
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="p-3 mb-4 rounded bg-red-900/30 border border-red-500/50 text-red-200 text-xs">
                      {errorMsg}
                    </div>
                  )}

                  <form className="space-y-4" onSubmit={handleSubmit}>
                    {/* Amount Selectors */}
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/85 mb-2">
                        Select Pledge Amount
                      </label>
                      <div className="grid grid-cols-4 gap-2 mb-2.5">
                        {["$25", "$50", "$100", "$500"].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => {
                              setSelectedAmount(amt);
                              setCustomAmount("");
                            }}
                            className={`py-2.5 text-xs font-mono font-bold rounded border transition-all cursor-pointer ${
                              selectedAmount === amt && !customAmount
                                ? "bg-[#38f6ff] text-[#03101a] border-[#7df9ff] shadow-[0_0_14px_rgba(0,229,255,0.55)]"
                                : "bg-[#040c18] text-cyan-100/85 border-cyan-400/30 hover:border-[#38f6ff]/70"
                            }`}
                          >
                            {amt}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min="5"
                        step="1"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        placeholder="Or enter custom dollar amount (e.g. 250)"
                        className="w-full bg-[#040c18] border border-cyan-400/30 rounded px-4 py-2 text-white placeholder-white/35 text-sm focus:outline-none focus:border-[#38f6ff]"
                      />
                    </div>

                    {/* Live Real-Time Impact Calculator */}
                    <div className="rounded-xl bg-[#030912]/90 border border-cyan-400/25 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
                        <span className="text-cyan-200">
                          Your {formatUsd(numericAmount)} Impact Breakdown
                        </span>
                        <span className="text-[#ffd147] font-bold">
                          {formatUsd(split.charitiesTotal)} to 3 Nonprofits
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                        <div className="flex items-center justify-between bg-amber-950/35 border border-[#ffd147]/25 rounded px-2.5 py-1.5">
                          <span className="text-amber-100/90">Hero Initiative (20¢)</span>
                          <span className="text-[#ffd147] font-bold">{formatUsd(split.hero)}</span>
                        </div>
                        <div className="flex items-center justify-between bg-cyan-950/35 border border-[#38f6ff]/25 rounded px-2.5 py-1.5">
                          <span className="text-cyan-100/90">Binc Shops (15¢)</span>
                          <span className="text-[#38f6ff] font-bold">{formatUsd(split.binc)}</span>
                        </div>
                        <div className="flex items-center justify-between bg-emerald-950/35 border border-emerald-400/25 rounded px-2.5 py-1.5">
                          <span className="text-emerald-100/90">CBLDF Legal (15¢)</span>
                          <span className="text-emerald-300 font-bold">
                            {formatUsd(split.cbldf)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between bg-slate-900/80 border border-white/15 rounded px-2.5 py-1.5">
                          <span className="text-slate-200/90">Scholarship (50¢)</span>
                          <span className="text-white font-bold">
                            {formatUsd(split.scholarship)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/85 mb-1">
                          Your Name
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Ross"
                          className="w-full bg-[#040c18] border border-cyan-400/30 rounded px-3.5 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#38f6ff]"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/85 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="supporter@example.com"
                          className="w-full bg-[#040c18] border border-cyan-400/30 rounded px-3.5 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#38f6ff]"
                          required
                        />
                      </div>
                    </div>

                    {/* Comic Shop / Sponsor Toggle */}
                    <div className="pt-1">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-sans text-white/85">
                        <input
                          type="checkbox"
                          checked={isStoreOrSponsor}
                          onChange={(e) => setIsStoreOrSponsor(e.target.checked)}
                          className="rounded bg-[#040c18] border-cyan-400/35 text-[#38f6ff] focus:ring-[#38f6ff]"
                        />
                        <span>
                          I represent a Local Comic Shop or Business sponsoring an episode
                        </span>
                      </label>
                    </div>

                    {isStoreOrSponsor && (
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-[#7df9ff] mb-1">
                          Comic Shop / Company &amp; City
                        </label>
                        <input
                          type="text"
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          placeholder="e.g. Mile High Comics (Denver, CO)"
                          className="w-full bg-[#040c18] border border-[#38f6ff]/40 rounded px-4 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#38f6ff]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/85 mb-1">
                        Dedication, Creator Tribute, or Research Note (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Honor a favorite comic creator, shout out your neighborhood comic shop, or suggest a key issue for our research desk..."
                        className="w-full bg-[#040c18] border border-cyan-400/30 rounded px-4 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#38f6ff]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full text-[#03101a] font-mono font-bold uppercase tracking-widest text-sm py-3.5 px-6 rounded-lg transition-all transform active:scale-95 mt-2 disabled:opacity-50 hover:brightness-110 cursor-pointer"
                      style={{
                        background:
                          "linear-gradient(90deg, #00e5ff 0%, #00b8ff 52%, #0084ff 100%)",
                        boxShadow: "0 0 18px rgba(0, 174, 255, 0.65)",
                      }}
                    >
                      {loading
                        ? "Opening Secure Checkout..."
                        : `Pledge ${formatUsd(numericAmount)} (${formatUsd(
                            split.charitiesTotal
                          )} to Charity)`}
                    </button>

                    <p className="text-[11px] text-cyan-100/65 leading-relaxed text-center pt-1">
                      50¢ of every dollar pledged through Panel Profits is disbursed to The Hero
                      Initiative (20¢), Binc Foundation (15¢), and CBLDF (15¢). Want an immediate
                      IRS 501(c)(3) tax receipt for 100% of your gift? Use the direct charity links
                      below.
                    </p>
                  </form>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* GLASSY BODY SECTION 1: THE THREE REAL 501(c)(3) CHARITIES (20¢ + 15¢ + 15¢) */}
        <section className="py-8 px-6 max-w-6xl mx-auto">
          <div className="p-7 sm:p-10 md:p-12 rounded-3xl bg-[#060b14]/65 backdrop-blur-2xl border border-[#c5a059]/35 shadow-2xl shadow-black/85 space-y-10">
            <div className="text-center space-y-3 max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 text-[#f3d893] text-xs font-mono uppercase tracking-widest">
                <ShieldCheck className="w-3.5 h-3.5 text-[#ffd147]" />
                Three Verified 501(c)(3) Nonprofits • 50¢ of Every Dollar
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white drop-shadow-lg">
                The Three Charities Our Scholarship Fund Supports
              </h2>
              <p className="text-slate-200/85 text-sm md:text-base leading-relaxed">
                Comics only exist—and endure as cultural equity—because of{" "}
                <strong className="text-white">the artists and writers who create them</strong>,{" "}
                <strong className="text-white">
                  the independent local shops that put them in readers&apos; hands
                </strong>
                , and{" "}
                <strong className="text-white">
                  the First Amendment advocates who defend them from censorship
                </strong>
                . Every pledge to Panel Profits dedicates 50¢ on the dollar across these three
                organizations—and we also link each charity directly below so you can give 100%
                straight to their 501(c)(3) funds anytime.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-7">
              {CHARITY_PILLARS.map((pillar) => (
                <div
                  key={pillar.id}
                  className={`rounded-2xl overflow-hidden bg-[#040913]/85 backdrop-blur-xl border ${pillar.accentBorder} hover:border-white/50 transition-all duration-300 flex flex-col shadow-xl`}
                >
                  <div className="relative h-48 w-full overflow-hidden bg-black/70">
                    <img
                      src={pillar.img}
                      alt={pillar.imgAlt}
                      className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500 opacity-85"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040913] via-[#040913]/25 to-transparent" />
                    <span className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-widest bg-black/85 text-white px-2.5 py-1 rounded border border-white/20">
                      {pillar.badge}
                    </span>
                    <span
                      className={`absolute bottom-3 right-3 text-xs font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${pillar.accentBg} ${pillar.accentBorder} ${pillar.accentText}`}
                    >
                      {pillar.centsLabel}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div>
                        <div
                          className={`text-[11px] font-mono uppercase tracking-wider font-semibold ${pillar.accentText}`}
                        >
                          {pillar.legalStatus}
                        </div>
                        <h3 className="font-serif font-bold text-xl text-white mt-1">
                          {pillar.name}
                        </h3>
                        <p className="text-xs font-medium text-slate-200 mt-1">
                          {pillar.headline}
                        </p>
                      </div>

                      <p className="text-xs text-slate-300/90 leading-relaxed">{pillar.mission}</p>

                      <p className="text-xs text-slate-300/75 leading-relaxed border-l-2 border-[#c5a059]/50 pl-3">
                        {pillar.whyItMatters}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400">Scholarship Fund Share</span>
                        <span className={`font-bold ${pillar.accentText}`}>
                          {pillar.centsLabel} ({pillar.percentLabel})
                        </span>
                      </div>

                      <a
                        href={pillar.directUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-white/5 hover:bg-white/15 border border-white/20 text-xs font-mono text-white transition-colors"
                      >
                        <span>{pillar.directCta}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Clear Stewardship & Cause-Support Transparency Box */}
            <div className="rounded-2xl bg-[#040914]/90 border border-[#c5a059]/35 p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#ffe066] font-bold">
                  <Scale className="w-4 h-4 text-[#ffd147]" />
                  Transparent Stewardship &amp; Tax-Deductibility Guidance
                </div>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Panel Profits (<em>The Comic Book Stock Exchange</em>) is an independent research,
                  publishing, and educational simulation platform—not a 501(c)(3) charity. Pledges
                  processed through our site allocate{" "}
                  <strong className="text-white">50¢ of every net dollar</strong> across{" "}
                  <strong className="text-[#ffd147]">The Hero Initiative (20¢)</strong>, the{" "}
                  <strong className="text-[#38f6ff]">Binc Foundation (15¢)</strong>, and the{" "}
                  <strong className="text-emerald-300">
                    Comic Book Legal Defense Fund (15¢)
                  </strong>{" "}
                  while funding independent open scholarship with the remaining{" "}
                  <strong className="text-white">50¢</strong>; accordingly, site pledges are not
                  tax-deductible as charitable contributions by the payer. Supporters wishing to
                  claim an immediate 100% IRS 501(c)(3) tax deduction may donate directly to{" "}
                  <a
                    href="https://www.heroinitiative.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#ffd147] hover:text-white"
                  >
                    The Hero Initiative
                  </a>
                  , the{" "}
                  <a
                    href="https://bincfoundation.org/how-can-i-support/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#38f6ff] hover:text-white"
                  >
                    Binc Foundation
                  </a>
                  , or the{" "}
                  <a
                    href="https://cbldf.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-emerald-300 hover:text-white"
                  >
                    CBLDF
                  </a>{" "}
                  using their official links above.
                </p>
              </div>
              <div className="shrink-0 rounded-xl bg-amber-950/50 border border-[#ffd147]/40 px-4 py-3 text-center font-mono">
                <div className="text-lg font-bold text-[#ffd147]">20¢ + 15¢ + 15¢</div>
                <div className="text-[10px] uppercase tracking-widest text-amber-100/85">
                  50¢ Charity Commitment
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* GLASSY BODY SECTION 2: THE GIANTS WHO BUILT THE FOUR-COLOR UNIVERSE */}
        <section className="py-8 px-6 max-w-6xl mx-auto">
          <div className="p-7 sm:p-10 md:p-12 rounded-3xl bg-[#060b14]/65 backdrop-blur-2xl border border-[#c5a059]/35 shadow-2xl shadow-black/85 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 text-[#f3d893] text-xs font-mono tracking-widest uppercase">
                  Why Creator Support Leads at 20¢ • Primary Archival Portraits
                </div>
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white drop-shadow-lg">
                  Honoring the Draughtsmen Who Built Sequential Art
                </h2>
                <p className="text-slate-200/85 text-sm leading-relaxed">
                  Every multi-million-dollar auction record and modern blockbuster traces back to a
                  drawing board, a bottle of India ink, and creators who often signed away lifetime
                  rights on the back of a paycheck. That history is why The Hero Initiative leads
                  our charitable commitment at 20¢ of every dollar.
                </p>
              </div>
              <div>
                <span className="inline-block text-xs font-mono text-[#ffe066] border border-[#c5a059]/45 bg-[#c5a059]/10 px-3.5 py-1.5 rounded-lg uppercase tracking-wider">
                  Creator Heritage Archive
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  name: "Jerry Siegel & Joe Shuster",
                  role: "Creators of Superman (1938)",
                  desc: "Historic 1930s Cleveland studio portrait taken before assigning Action Comics #1 rights for $130.",
                  img: "/images/fig02_siegel_shuster_cleveland.jpg",
                  tag: "Golden Age Pioneers",
                },
                {
                  name: "Jack Kirby & Steve Ditko",
                  role: "Architects of Silver Age Marvel",
                  desc: "Archival portraits of the visual minds behind Captain America, Fantastic Four, and Spider-Man.",
                  img: "/images/fig05_kirby_ditko_portraits.jpg",
                  tag: "Visual Architects",
                },
                {
                  name: "Matt Baker & Phantom Lady",
                  role: "Pioneering Golden Age Master",
                  desc: "Celebrated African American illustrator whose line elegance defined pre-Code Golden Age sequential art.",
                  img: "/images/fig07_matt_baker_phantom_lady_17.jpg",
                  tag: "Pre-Code Virtuoso",
                },
                {
                  name: "Bill Everett & Sub-Mariner",
                  role: "Creator of Namor & Daredevil",
                  desc: "1941 wartime sequential composition exemplifying early comic kinetic storytelling and hand-lettered craft.",
                  img: "/images/fig04_sub_mariner_wwii.jpg",
                  tag: "Founding Master",
                },
              ].map((creator) => (
                <div
                  key={creator.name}
                  className="group rounded-2xl overflow-hidden bg-[#040913]/85 border border-white/15 hover:border-[#c5a059]/65 transition-all duration-300 flex flex-col shadow-lg"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/70">
                    <img
                      src={creator.img}
                      alt={creator.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040913] via-transparent to-transparent" />
                    <span className="absolute top-2.5 left-2.5 text-[9px] font-mono font-bold uppercase tracking-wider bg-black/85 text-[#ffe066] px-2 py-0.5 rounded border border-[#c5a059]/40">
                      {creator.tag}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-serif font-bold text-white group-hover:text-[#ffe066] transition-colors">
                        {creator.name}
                      </h4>
                      <div className="text-[11px] font-mono text-[#c5a059] font-medium">
                        {creator.role}
                      </div>
                      <p className="text-xs text-slate-300/80 font-sans leading-relaxed mt-2">
                        {creator.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* GLASSY BODY SECTION 3: PATRON & LOCAL COMIC SHOP SPONSORSHIP TIERS */}
        <section className="py-8 px-6 max-w-6xl mx-auto">
          <div className="p-7 sm:p-10 md:p-12 rounded-3xl bg-[#060b14]/65 backdrop-blur-2xl border border-[#c5a059]/35 shadow-2xl shadow-black/85 space-y-8">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <div className="text-xs font-mono uppercase tracking-widest text-[#ffe066]">
                Ways to Partner &amp; Support
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                Individual Patrons, Local Comic Shops &amp; Monograph Underwriters
              </h2>
              <p className="text-xs sm:text-sm text-slate-200/80">
                Every tier below carries the exact same 50¢-per-dollar charitable commitment (20¢
                Hero Initiative • 15¢ Binc Foundation • 15¢ CBLDF).
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-[#040913]/85 border border-white/15 rounded-2xl p-6 space-y-3">
                <Radio className="w-8 h-8 text-[#38f6ff]" />
                <div>
                  <h3 className="font-serif font-bold text-white text-lg">
                    Reader &amp; Listener Patron
                  </h3>
                  <p className="text-xs font-mono text-[#38f6ff] mt-0.5">
                    $25 – $100 • ($12.50 – $50.00 to Charity)
                  </p>
                </div>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Directly supports creators in medical need, independent shop workers facing
                  emergencies, First Amendment legal defense, and ad-free Panel Profits episodes and
                  open market-history white papers.
                </p>
              </div>

              <div className="bg-[#040913]/85 border border-[#c5a059]/45 rounded-2xl p-6 space-y-3">
                <Store className="w-8 h-8 text-[#ffd147]" />
                <div>
                  <h3 className="font-serif font-bold text-white text-lg">
                    Local Comic Shop Sponsor
                  </h3>
                  <p className="text-xs font-mono text-[#ffd147] mt-0.5">
                    $250 – $500 • ($125 – $250 to Charity)
                  </p>
                </div>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Dedicated podcast episode shoutout and store spotlight honoring your brick-and-mortar
                  comic shop—while channeling half of your sponsorship into Hero Initiative, Binc
                  Foundation, and CBLDF.
                </p>
              </div>

              <div className="bg-[#040913]/85 border border-emerald-400/40 rounded-2xl p-6 space-y-3">
                <Sparkles className="w-8 h-8 text-emerald-300" />
                <div>
                  <h3 className="font-serif font-bold text-white text-lg">
                    Monograph &amp; Research Patron
                  </h3>
                  <p className="text-xs font-mono text-emerald-300 mt-0.5">
                    $1,000+ • ($500+ to Charity)
                  </p>
                </div>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Permanent patron acknowledgment in the published <em>Panel Profits</em> edition
                  roll of honor alongside a $500+ combined grant allocation across sequential
                  art&apos;s three flagship 501(c)(3) nonprofits.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Glassy Footer Card */}
        <footer className="mt-8 mb-12 max-w-3xl mx-auto px-6 py-5 rounded-2xl border border-[#c5a059]/35 bg-[#060b14]/70 backdrop-blur-2xl text-center text-xs uppercase tracking-widest text-slate-200 shadow-2xl">
          <p className="mb-1 font-semibold text-white">
            Panel Profits • Scholarship &amp; Sequential Art Community Fund
          </p>
          <p className="text-slate-300/80 text-[10px]">
            20¢ The Hero Initiative • 15¢ Binc Foundation • 15¢ Comic Book Legal Defense Fund • 50¢
            Independent Open Research
          </p>
        </footer>
      </div>
    </div>
  );
}
