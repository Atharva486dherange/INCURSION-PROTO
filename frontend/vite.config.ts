import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, ".", "VITE_").VITE_PUBLIC_BASE || (mode === "pages" ? "/INCURSION-PROTO/" : "/"),
  plugins: [react(), tailwindcss()],
  build: { assetsDir: mode === "pages" ? "pages-assets" : "assets" },
  server: {
    port: 5173,
    fs: { allow: [".", "../backend/app/catalogue.json"] },
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test-setup.ts",
  },
}));
