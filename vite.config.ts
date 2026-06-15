import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("guide-examples")) return "guide-content";
          if (id.includes("@tanstack/react-query")) return "query";
          if (id.includes("dexie")) return "persistence";
          return undefined;
        }
      }
    }
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: true
  }
});
