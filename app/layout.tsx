import type { Metadata, Viewport } from "next";
import { Hind } from "next/font/google";
import "./globals.css";
import { MarketShell } from "@/components/shell/market-shell";
import { QueryProvider } from "@/components/providers/query-provider";
import { BetaFeedbackDrawer } from "@/components/BetaFeedbackDrawer";
import { PwaRegister } from "@/components/shell/pwa-register";
import { getSiteBaseUrl } from "@/lib/auth/origin";

const hind = Hind({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-hind",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#07080B",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteBaseUrl()),
  applicationName: "ComicBookStockExchange.com",
  title: "ComicBookStockExchange.com | Autonomous Comic Equity Exchange & Valuation",
  description:
    "ComicBookStockExchange.com: Autonomous comic-book equity exchange, valuation clearinghouse, and market intelligence platform indexing 3,481,445 authoritative comic records.",
  keywords: [
    "ComicBookStockExchange.com",
    "Comic Book Stock Exchange",
    "CBSE",
    "Comic Equity Valuation",
    "Comic Catalog",
    "Comic Market Intelligence",
    "CGC 9.8 Sovereign Benchmark",
  ],
  openGraph: {
    type: "website",
    siteName: "ComicBookStockExchange.com",
    title: "ComicBookStockExchange.com | Autonomous Comic Equity Exchange",
    description:
      "Autonomous comic-book equity exchange, 341,596-issue supply clearinghouse, grading arbitrage screeners, and live market indices.",
    url: getSiteBaseUrl(),
    images: [
      {
        url: "/brand/og-default.png",
        width: 1200,
        height: 630,
        alt: "ComicBookStockExchange.com — Autonomous Comic Equity Exchange",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ComicBookStockExchange.com | Autonomous Comic Equity Exchange",
    description:
      "Autonomous comic-book equity exchange, 341,596-issue supply clearinghouse, and live market indices.",
    images: ["/brand/og-default.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CBSE",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const revalidate = 60;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${hind.variable} ${hind.className}`}>
      <body className="flex min-h-screen flex-col bg-[#07080B] text-slate-100 antialiased overflow-x-clip">
        <QueryProvider>
          <PwaRegister />
          <MarketShell>{children}</MarketShell>
          <BetaFeedbackDrawer />
        </QueryProvider>
      </body>
    </html>
  );
}
