import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    include: ["lib/**/*.test.ts"],
    environment: "node",
  },
  resolve: {
    alias: {
      // import.meta.dirname en vez de __dirname: el archivo es .mts (ESM).
      "@": path.resolve(import.meta.dirname, "./"),
    },
  },
});
