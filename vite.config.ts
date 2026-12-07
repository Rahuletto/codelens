import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import vercel from "vite-plugin-vercel";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    // Dev parity with the Worker same-origin proxy (worker.ts):
    // /api/ai/v1/* -> https://ai.marban.lol/v1/*
    proxy: {
      "/api/ai": {
        target: "https://ai.marban.lol",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ai/, ""),
      },
    },
  },
  preview: {
    proxy: {
      "/api/ai": {
        target: "https://ai.marban.lol",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ai/, ""),
      },
    },
  },
  plugins: [react(), vercel()].filter(Boolean),
  define: {
    __APP_ENV__: process.env.VITE_VERCEL_ENV,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
