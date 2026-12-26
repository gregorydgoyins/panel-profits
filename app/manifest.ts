import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ComicBookStockExchange.com — Panel Profits",
    short_name: "CBSE",
    description:
      "Autonomous comic-book equity exchange, 341,596-issue supply clearinghouse, grading arbitrage screeners, and mobile bin radar.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#07080B",
    theme_color: "#07080B",
    categories: ["finance", "entertainment", "books"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Search Comics",
        short_name: "Comics",
        description: "Browse and search the 3.48M comic catalog",
        url: "/comics",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Market Indices",
        short_name: "Markets",
        description: "Live CE70, PPIX100, and key hubs",
        url: "/market",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Bin Radar",
        short_name: "Radar",
        description: "Mobile comic show & back-issue bin scanner",
        url: "/bin-radar",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Watchlist",
        short_name: "Watchlist",
        description: "Target buy prices and alerts",
        url: "/watchlist",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
