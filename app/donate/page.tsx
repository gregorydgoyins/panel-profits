"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Heart,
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
  humanImpact: string;
  directUrl: string;
  directCta: string;
  icon: "creator" | "shop" | "legal";
  accentText: string;
  accentBorder: string;
  accentBg: string;
  glowGradient: string;
}

const CHARITY_PILLARS: CharityPillar[] = [
  {
    id: "hero-initiative",
    centsLabel: "20¢ of Every $1",
    percentLabel: "20% Allocation",
    badge: "Creator Healthcare & Retirement Safety Net",
    name: "The Hero Initiative",
    legalStatus: "Federally Recognized 501(c)(3) Nonprofit Charity",
    headline: "Medical Aid, Emergency Living Relief & Dignified Care for Veteran Comic Creators",
    mission:
      "Chartered in 2000 as the first federally recognized 501(c)(3) charity dedicated exclusively to comic book creators, The Hero Initiative creates a real financial safety net for the writers, pencillers, inkers, colorists, and letterers who built sequential art.",
    humanImpact:
      "For decades, work-for-hire creators poured their eyesight and youth onto Bristol board with zero health insurance, zero royalties, and zero retirement plans. Today, The Hero Initiative pays hospital and dental bills, prevents evictions, keeps heat and utilities on, and ensures aging comic creators live with dignity and care.",
    directUrl: "https://www.heroinitiative.org/",
    directCta: "Donate Directly at HeroInitiative.org",
    icon: "creator",
    accentText: "text-[#ffd147]",
    accentBorder: "border-[#ffd147]/45",
    accentBg: "bg-amber-950/55",
    glowGradient: "from-amber-500/20 via-amber-900/10 to-transparent",
  },
  {
    id: "binc-foundation",
    centsLabel: "15¢ of Every $1",
    percentLabel: "15% Allocation",
    badge: "Comic Shop Owners & Employees in Crisis",
    name: "Book Industry Charitable (Binc) Foundation",
    legalStatus: "501(c)(3) Nonprofit • Comic Shop & Bookstore Relief",
    headline: "Emergency Financial & Medical Grants for Independent Comic Shop Workers",
    mission:
      "The only 501(c)(3) nonprofit organization in the country dedicated specifically to assisting independent bookstore and comic shop owners and employees facing unforeseen financial emergencies, medical crises, or severe hardship.",
    humanImpact:
      "Local comic shops operate on thin margins driven by pure love for the medium. When a sudden cancer diagnosis, surgery, flood, fire, or family tragedy hits a shopkeeper or counter employee, Binc steps in with confidential emergency grants so the people keeping neighborhood comic culture alive are never left to fall alone.",
    directUrl: "https://bincfoundation.org/how-can-i-support/",
    directCta: "One-Time or Monthly Gift at BincFoundation.org",
    icon: "shop",
    accentText: "text-[#38f6ff]",
    accentBorder: "border-[#38f6ff]/45",
    accentBg: "bg-cyan-950/55",
    glowGradient: "from-cyan-500/20 via-cyan-900/10 to-transparent",
  },
  {
    id: "cbldf",
    centsLabel: "15¢ of Every $1",
    percentLabel: "15% Allocation",
    badge: "Legal Aid & First Amendment Protection",
    name: "Comic Book Legal Defense Fund (CBLDF)",
    legalStatus: "501(c)(3) Nonprofit • Legal Aid & Free Expression",
    headline: "Legal Aid, First Amendment Defense & Rights Education for the Comic Community",
    mission:
      "A 501(c)(3) nonprofit organization providing urgent legal aid, First Amendment constitutional defense, and educational resources to protect comic book retailers, creators, educators, and libraries facing censorship or legal challenges.",
    humanImpact:
      "Most working artists, local shop owners, teachers, and librarians could never afford tens of thousands of dollars in legal retainers when threatened with censorship, local takedowns, or prosecution. CBLDF puts experienced legal counsel directly in their corner when it matters most.",
    directUrl: "https://cbldf.org/",
    directCta: "Support Legal Defense at CBLDF.org",
    icon: "legal",
    accentText: "text-emerald-300",
    accentBorder: "border-emerald-400/45",
    accentBg: "bg-emerald-950/55",
    glowGradient: "from-emerald-500/20 via-emerald-900/10 to-transparent",
  },
];

function PillarIcon({ kind, className }: { kind: CharityPillar["icon"]; className?: string }) {
  if (kind === "creator") return <Heart className={className} />;
  if (kind === "shop") return <Store className={className} />;
  return <Scale className={className} />;
}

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
      {/* Rich atmospheric vignette — lightened so temple architecture shines through glass */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-gradient-to-b from-[#05080e]/25 via-transparent to-[#05080e]/60" />

      {/* Main interactive container */}
      <div className="relative z-10">
        {/* Shared Sticky Parallax Header */}
        <EditorialStickyNav currentPage="donate" />

        {/* GLASSY HERO HEADER & PLEDGE GATE */}
        <header className="relative pt-14 md:pt-16 pb-10 px-6 max-w-6xl mx-auto text-center">
          <div className="p-7 sm:p-10 md:p-12 rounded-3xl bg-[#060b14]/38 backdrop-blur-xl border border-[#c5a059]/40 shadow-2xl shadow-black/65 space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/45 text-[#f3d893] text-xs font-mono tracking-widest uppercase">
              <span className="inline-block w-2 h-2 rounded-full bg-[#ffd147] animate-pulse" />
              50¢ of Every Dollar Cares for Creators, Comic Shops &amp; Legal Defense
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white leading-tight drop-shadow-lg">
              CARE FOR THE PEOPLE WHO BUILT COMICS.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffe299] via-[#c5a059] to-[#e7c87d]">
                KEEP THE SCHOLARSHIP INDEPENDENT.
              </span>
            </h1>

            <p className="text-base md:text-xl text-slate-100/90 font-serif max-w-3xl mx-auto leading-relaxed drop-shadow">
              Behind every treasured comic book are real human beings—aging artists and writers who
              worked decades without pensions or health insurance, independent shopkeepers keeping
              neighborhood stores alive, and creators and retailers who need legal protection when
              challenged. That is why{" "}
              <strong className="text-[#ffe066]">
                50¢ of every dollar pledged here goes directly to The Hero Initiative (20¢), the
                Binc Foundation (15¢), and the Comic Book Legal Defense Fund (15¢)
              </strong>
              —while <strong className="text-white">50¢</strong> funds ad-free, kickback-free Panel
              Profits scholarship.
            </p>

            {/* Visual Per-Dollar Allocation Bar */}
            <div className="max-w-4xl mx-auto rounded-2xl bg-[#040914]/45 backdrop-blur-md border border-white/20 p-4 sm:p-5 text-left space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono uppercase tracking-wider">
                <span className="text-[#ffe066] font-bold">
                  How Every $1.00 Is Put to Work
                </span>
                <span className="text-cyan-200/80">
                  20¢ Creators • 15¢ Local Shops • 15¢ Legal Defense • 50¢ Open Scholarship
                </span>
              </div>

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
                    Creator medical &amp; retirement care
                  </div>
                </div>
                <div className="rounded-lg bg-cyan-950/40 border border-[#38f6ff]/35 p-2.5">
                  <div className="font-mono font-bold text-[#38f6ff]">15¢ • Binc Foundation</div>
                  <div className="text-[11px] text-slate-200/85 mt-0.5">
                    Comic shop &amp; staff hardship aid
                  </div>
                </div>
                <div className="rounded-lg bg-emerald-950/40 border border-emerald-400/35 p-2.5">
                  <div className="font-mono font-bold text-emerald-300">15¢ • CBLDF</div>
                  <div className="text-[11px] text-slate-200/85 mt-0.5">
                    Legal aid &amp; First Amendment defense
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900/75 border border-[#c5a059]/35 p-2.5">
                  <div className="font-mono font-bold text-[#e7c87d]">50¢ • Open Scholarship</div>
                  <div className="text-[11px] text-slate-200/85 mt-0.5">
                    Research, podcasts &amp; free education
                  </div>
                </div>
              </div>
            </div>

            {/* Donation & Sponsor Form Card — Electric Icy Blue Unlock Gate */}
            <div className="max-w-xl mx-auto bg-[#040d18]/58 backdrop-blur-xl rounded-2xl p-6 sm:p-8 relative overflow-hidden text-left unlock-rim-ice">
              {checkoutSuccess || submitted ? (
                <div className="relative z-10 text-center py-8 space-y-4">
                  <CheckCircle2 className="w-16 h-16 text-[#38f6ff] mx-auto animate-bounce" />
                  <h3 className="text-2xl font-serif font-bold text-white">
                    Thank You for Standing With Creators, Shops &amp; Scholarship
                  </h3>
                  <p className="text-sm text-white/85 leading-relaxed font-sans">
                    Your pledge has been recorded. Fifty cents of every dollar is earmarked for{" "}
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
                      Contribute to the Scholarship &amp; Creator Care Fund
                    </h3>
                    <p className="text-xs text-cyan-100/75 font-sans mt-1">
                      Give as a reader or listener, or sponsor an episode on behalf of your local
                      comic shop.
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="p-3 mb-4 rounded bg-red-900/30 border border-red-500/50 text-red-200 text-xs">
                      {errorMsg}
                    </div>
                  )}

                  <form className="space-y-4" onSubmit={handleSubmit}>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/85 mb-2">
                        Select Contribution Amount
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
                          Your {formatUsd(numericAmount)} Split
                        </span>
                        <span className="text-[#ffd147] font-bold">
                          {formatUsd(split.charitiesTotal)} to 3 Charities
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
                          placeholder="Your Name"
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
                          placeholder="you@example.com"
                          className="w-full bg-[#040c18] border border-cyan-400/30 rounded px-3.5 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#38f6ff]"
                          required
                        />
                      </div>
                    </div>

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
                          placeholder="e.g. Neighborhood Comics (Savannah, GA)"
                          className="w-full bg-[#040c18] border border-[#38f6ff]/40 rounded px-4 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#38f6ff]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/85 mb-1">
                        Creator Tribute or Neighborhood Shop Shoutout (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Dedicate your pledge to a creator whose stories mattered to you, or name the local comic shop that raised you..."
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
                      50¢ of every dollar pledged here goes to The Hero Initiative (20¢), Binc
                      Foundation (15¢), and CBLDF (15¢). Prefer a 100% direct IRS tax-deductible
                      gift straight to the charity? Use their official links below.
                    </p>
                  </form>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* GLASSY BODY SECTION 1: WHY THIS HUMAN SAFETY NET EXISTS (NO MORE FORGOTTEN CREATORS) */}
        <section className="py-6 px-6 max-w-6xl mx-auto">
          <div className="p-7 sm:p-10 md:p-12 rounded-3xl bg-[#060b14]/38 backdrop-blur-xl border border-[#c5a059]/40 shadow-2xl shadow-black/65 space-y-8">
            <div className="max-w-3xl mx-auto text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 text-[#f3d893] text-xs font-mono tracking-widest uppercase">
                <Heart className="w-3.5 h-3.5 text-[#ffd147]" />
                The Human Side of Comic History • Why We Give Back
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white drop-shadow-lg">
                No Creator or Shopkeeper Should Ever Go Forgotten, Unprotected, or Without Care
              </h2>
              <p className="text-slate-200/90 text-sm md:text-base leading-relaxed">
                You cannot celebrate multi-million-dollar comic valuations while ignoring what
                happened to the human beings who created the medium. Too many of the giants who gave
                the world its most beloved characters grew old without pensions, without legal
                representation, and without basic healthcare or retirement security.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="rounded-2xl bg-[#040913]/48 backdrop-blur-md border border-[#ffd147]/35 p-6 space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#ffd147] font-bold">
                  Why Creator Care Matters (20¢)
                </div>
                <h3 className="font-serif font-bold text-lg text-white">
                  Aging Pioneers Left Without Pensions or Healthcare
                </h3>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  For generations, veteran creators worked round-the-clock freelance schedules with
                  no safety net. Artists who defined entire eras—from pioneers who passed away far
                  too young without medical coverage, to silver-and-bronze-age architects who
                  watched studios turn their characters into billion-dollar empires while they
                  fought for basic recognition or grew old alone in modest walk-up apartments—had
                  nowhere to turn when eyesight failed, surgeries mounted, or work dried up.{" "}
                  <strong className="text-[#ffe066]">The Hero Initiative</strong> exists so no
                  writer, penciller, inker, colorist, or letterer ever faces retirement, illness, or
                  hardship forgotten and alone.
                </p>
              </div>

              <div className="rounded-2xl bg-[#040913]/48 backdrop-blur-md border border-emerald-400/35 p-6 space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-widest text-emerald-300 font-bold">
                  Why Legal Defense Matters (15¢)
                </div>
                <h3 className="font-serif font-bold text-lg text-white">
                  From $130 Check Releases &amp; Uncredited Work to Modern Legal Threats
                </h3>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Comic history was scarred from the very beginning by what happens when working
                  creators and small businesses lack legal counsel—from young kids signing away
                  billion-dollar creations on the back of a $130 check, to foundational co-creators
                  dying broke after decades without credit on the very characters they invented, to
                  local retailers and librarians hauled into legal battles over what people are
                  allowed to read.{" "}
                  <strong className="text-emerald-300">
                    The Comic Book Legal Defense Fund (CBLDF)
                  </strong>{" "}
                  provides real legal aid, rights education, and First Amendment defense when
                  creators, shops, and libraries cannot afford to fight alone.
                </p>
              </div>

              <div className="rounded-2xl bg-[#040913]/48 backdrop-blur-md border border-[#38f6ff]/35 p-6 space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#38f6ff] font-bold">
                  Why Local Shop Relief Matters (15¢)
                </div>
                <h3 className="font-serif font-bold text-lg text-white">
                  Protecting the Families &amp; Staff Behind the Comic Counter
                </h3>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Independent comic book stores saved sequential art when newsstands walked away.
                  Yet most local shops are family-run businesses staffed by devoted employees with
                  minimal financial cushion. One unexpected hospital stay, storm flood, shop fire,
                  or family crisis can push a shop owner or employee to the brink overnight.{" "}
                  <strong className="text-[#38f6ff]">The Binc Foundation</strong> is the only
                  501(c)(3) in America dedicated to emergency financial and medical assistance for
                  independent comic shop and bookstore owners and staff.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* GLASSY BODY SECTION 2: THE THREE REAL 501(c)(3) CHARITIES (20¢ + 15¢ + 15¢) */}
        <section className="py-6 px-6 max-w-6xl mx-auto">
          <div className="p-7 sm:p-10 md:p-12 rounded-3xl bg-[#060b14]/38 backdrop-blur-xl border border-[#c5a059]/40 shadow-2xl shadow-black/65 space-y-10">
            <div className="text-center space-y-3 max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/40 text-[#f3d893] text-xs font-mono uppercase tracking-widest">
                <ShieldCheck className="w-3.5 h-3.5 text-[#ffd147]" />
                Three Verified 501(c)(3) Nonprofits • 20¢ + 15¢ + 15¢ of Every Dollar
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white drop-shadow-lg">
                The Three Charities Supported by Every Pledge
              </h2>
              <p className="text-slate-200/85 text-sm md:text-base leading-relaxed">
                Every dollar contributed to our Scholarship Fund allocates 50¢ across these three
                501(c)(3) organizations—and we also link each organization directly below so you can
                make a one-time or recurring 100% tax-deductible donation straight to them anytime.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-7">
              {CHARITY_PILLARS.map((pillar) => (
                <div
                  key={pillar.id}
                  className={`rounded-2xl overflow-hidden bg-[#040913]/50 backdrop-blur-md border ${pillar.accentBorder} hover:border-white/50 transition-all duration-300 flex flex-col shadow-xl`}
                >
                  {/* Glassy Medallion Header (Zero Specimen Cover Clutter) */}
                  <div
                    className={`p-6 border-b border-white/10 bg-gradient-to-br ${pillar.glowGradient} space-y-3`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl border ${pillar.accentBorder} ${pillar.accentBg} flex items-center justify-center`}
                      >
                        <PillarIcon kind={pillar.icon} className={`w-5 h-5 ${pillar.accentText}`} />
                      </div>
                      <span
                        className={`text-xs font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${pillar.accentBg} ${pillar.accentBorder} ${pillar.accentText}`}
                      >
                        {pillar.centsLabel}
                      </span>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-widest text-slate-300/80">
                        {pillar.badge}
                      </div>
                      <h3 className="font-serif font-bold text-xl text-white mt-1">
                        {pillar.name}
                      </h3>
                      <div
                        className={`text-[11px] font-mono font-semibold mt-0.5 ${pillar.accentText}`}
                      >
                        {pillar.legalStatus}
                      </div>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-white leading-snug">
                        {pillar.headline}
                      </p>
                      <p className="text-xs text-slate-200/90 leading-relaxed">{pillar.mission}</p>
                      <p className="text-xs text-slate-300/85 leading-relaxed border-l-2 border-[#c5a059]/50 pl-3">
                        {pillar.humanImpact}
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
            <div className="rounded-2xl bg-[#040914]/48 backdrop-blur-md border border-[#c5a059]/40 p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#ffe066] font-bold">
                  <Scale className="w-4 h-4 text-[#ffd147]" />
                  Transparent Stewardship &amp; Direct 501(c)(3) Giving Option
                </div>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Panel Profits (<em>The Comic Book Stock Exchange</em>) is an independent research,
                  publishing, and educational simulation platform—not itself a 501(c)(3) charity.
                  Pledges made through our checkout allocate{" "}
                  <strong className="text-white">50¢ of every net dollar</strong> across{" "}
                  <strong className="text-[#ffd147]">The Hero Initiative (20¢)</strong>, the{" "}
                  <strong className="text-[#38f6ff]">Binc Foundation (15¢)</strong>, and the{" "}
                  <strong className="text-emerald-300">
                    Comic Book Legal Defense Fund (15¢)
                  </strong>{" "}
                  while funding independent open scholarship with the remaining{" "}
                  <strong className="text-white">50¢</strong>; accordingly, pledges through Panel
                  Profits are not tax-deductible as direct charitable contributions. Supporters who
                  wish to claim a 100% IRS 501(c)(3) tax deduction can donate directly at{" "}
                  <a
                    href="https://www.heroinitiative.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#ffd147] hover:text-white"
                  >
                    HeroInitiative.org
                  </a>
                  ,{" "}
                  <a
                    href="https://bincfoundation.org/how-can-i-support/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#38f6ff] hover:text-white"
                  >
                    BincFoundation.org
                  </a>
                  , or{" "}
                  <a
                    href="https://cbldf.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-emerald-300 hover:text-white"
                  >
                    CBLDF.org
                  </a>
                  .
                </p>
              </div>
              <div className="shrink-0 rounded-xl bg-amber-950/50 border border-[#ffd147]/40 px-4 py-3 text-center font-mono">
                <div className="text-lg font-bold text-[#ffd147]">20¢ + 15¢ + 15¢</div>
                <div className="text-[10px] uppercase tracking-widest text-amber-100/85">
                  50¢ Human Care Split
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* GLASSY BODY SECTION 3: PATRON & LOCAL COMIC SHOP SPONSORSHIP TIERS */}
        <section className="py-6 px-6 max-w-6xl mx-auto">
          <div className="p-7 sm:p-10 md:p-12 rounded-3xl bg-[#060b14]/38 backdrop-blur-xl border border-[#c5a059]/40 shadow-2xl shadow-black/65 space-y-8">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <div className="text-xs font-mono uppercase tracking-widest text-[#ffe066]">
                Ways to Partner &amp; Support
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                Reader Patrons, Local Comic Shops &amp; Monograph Supporters
              </h2>
              <p className="text-xs sm:text-sm text-slate-200/80">
                Every contribution tier shares the exact same 50¢-per-dollar commitment to creator
                retirement &amp; medical care (20¢), comic shop emergency aid (15¢), and legal
                defense (15¢).
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-[#040913]/48 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-3">
                <Radio className="w-8 h-8 text-[#38f6ff]" />
                <div>
                  <h3 className="font-serif font-bold text-white text-lg">
                    Reader &amp; Listener Supporter
                  </h3>
                  <p className="text-xs font-mono text-[#38f6ff] mt-0.5">
                    $25 – $100 • ($12.50 – $50.00 to Charity)
                  </p>
                </div>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Helps fund medical, dental, and living support for aging creators, emergency aid
                  for local shop workers, First Amendment legal defense, and ad-free Panel Profits
                  episodes.
                </p>
              </div>

              <div className="bg-[#040913]/48 backdrop-blur-md border border-[#c5a059]/45 rounded-2xl p-6 space-y-3">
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
                  On-air episode spotlight celebrating your neighborhood brick-and-mortar comic book
                  store while directing half of your sponsorship into Hero Initiative, Binc
                  Foundation, and CBLDF.
                </p>
              </div>

              <div className="bg-[#040913]/48 backdrop-blur-md border border-emerald-400/40 rounded-2xl p-6 space-y-3">
                <Sparkles className="w-8 h-8 text-emerald-300" />
                <div>
                  <h3 className="font-serif font-bold text-white text-lg">
                    Monograph &amp; Fellowship Patron
                  </h3>
                  <p className="text-xs font-mono text-emerald-300 mt-0.5">
                    $1,000+ • ($500+ to Charity)
                  </p>
                </div>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  Permanent patron recognition in the published <em>Panel Profits</em> edition roll
                  of honor alongside $500+ supporting creator retirement care, shopkeeper relief,
                  and legal defense.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Glassy Footer Card */}
        <footer className="mt-8 mb-12 max-w-3xl mx-auto px-6 py-5 rounded-2xl border border-[#c5a059]/40 bg-[#060b14]/42 backdrop-blur-xl text-center text-xs uppercase tracking-widest text-slate-100 shadow-2xl">
          <p className="mb-1 font-semibold text-white">
            Panel Profits • Creator Care, Shopkeeper Relief &amp; Independent Scholarship Fund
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
