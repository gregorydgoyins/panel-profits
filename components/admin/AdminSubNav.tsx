"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Activity, Users } from "lucide-react";

const ADMIN_LINKS = [
  {
    href: "/admin/beta-feedback",
    label: "Beta, Orders & Podcast",
    icon: Users,
  },
  {
    href: "/admin/gpa-matches",
    label: "GPA Matches",
    icon: ShieldCheck,
  },
  {
    href: "/admin/nightly-report",
    label: "Nightly Report",
    icon: Activity,
  },
];

export function AdminSubNav() {
  const pathname = usePathname();

  return (
    <div className="border-b border-white/10 bg-[#050912]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
          Panel Profits Admin Console
        </div>
        <nav className="flex flex-wrap items-center gap-2" aria-label="Admin Navigation">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-mono transition-colors ${
                  active
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 font-semibold"
                    : "text-slate-300 border border-white/10 bg-white/5 hover:border-white/25 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
