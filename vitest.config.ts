import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    testTimeout: 30_000,
    // Quarantined code (e.g. Sniper) is dead until revisited; never run or count its tests.
    exclude: ["**/node_modules/**", "**/.next/**", "_quarantine/**", "quarantine/**"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
