/**
 * Capacitor native wrapper configuration for ComicBookStockExchange.com.
 *
 * Keeps the production Next.js server (https://comicbookstockexchange.com) as
 * the live shell so iOS App Store and Google Play builds inherit live census,
 * pricing, and API updates without waiting on store review cycles.
 *
 * Typed structurally without importing @capacitor/cli so the web build stays
 * zero-dependency until native packaging is run (see docs/MOBILE_APP_PACKAGING.md).
 */
export interface CapacitorAppConfig {
  appId: string;
  appName: string;
  webDir: string;
  backgroundColor: string;
  server: {
    url: string;
    cleartext: boolean;
    allowNavigation: string[];
  };
  ios: {
    contentInset: "automatic" | "scrollableAxes" | "never" | "always";
    backgroundColor: string;
    preferredContentMode: "mobile" | "desktop" | "recommended";
  };
  android: {
    backgroundColor: string;
    allowMixedContent: boolean;
    captureInput: boolean;
  };
  plugins: {
    SplashScreen: {
      launchShowDuration: number;
      launchAutoHide: boolean;
      backgroundColor: string;
      showSpinner: boolean;
      androidScaleType: string;
    };
    StatusBar: {
      style: "DARK" | "LIGHT";
      backgroundColor: string;
      overlaysWebView: boolean;
    };
  };
}

const config: CapacitorAppConfig = {
  appId: "com.comicbookstockexchange.app",
  appName: "ComicBookStockExchange",
  webDir: "public",
  backgroundColor: "#07080B",
  server: {
    url: "https://comicbookstockexchange.com",
    cleartext: false,
    allowNavigation: [
      "comicbookstockexchange.com",
      "*.comicbookstockexchange.com",
      "*.supabase.co",
    ],
  },
  ios: {
    contentInset: "automatic",
    backgroundColor: "#07080B",
    preferredContentMode: "mobile",
  },
  android: {
    backgroundColor: "#07080B",
    allowMixedContent: false,
    captureInput: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: "#07080B",
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#07080B",
      overlaysWebView: false,
    },
  },
};

export default config;
