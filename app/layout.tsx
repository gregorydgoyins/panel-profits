import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MarketShell } from "@/components/shell/market-shell";
import { QueryProvider } from "@/components/providers/query-provider";
import { BetaFeedbackDrawer } from "@/components/BetaFeedbackDrawer";
import { PwaRegister } from "@/components/shell/pwa-register";
import { getSiteBaseUrl } from "@/lib/auth/origin";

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
    <html lang="en" className="dark font-hind">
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
