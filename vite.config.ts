import { defineConfig, loadEnv, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import vercel from "vite-plugin-vercel";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Dev/preview parity only: the Vite dev server injects the same secret
  // server-side that worker.ts injects in production. This file runs in Node;
  // AI_MARBAN_API_KEY (no VITE_ prefix) is never inlined into the client bundle.
  const devEnv = loadEnv(mode, process.cwd(), "");
  const devAuthorization = devEnv.AI_MARBAN_API_KEY
    ? `Bearer ${devEnv.AI_MARBAN_API_KEY}`
    : undefined;

  // Dev parity with the Worker same-origin proxy (worker.ts):
  // /api/ai/v1/* -> https://ai.marban.lol/v1/*
  const aiProxy: ProxyOptions = {
    target: "https://ai.marban.lol",
    changeOrigin: true,
    rewrite: (requestPath) => requestPath.replace(/^\/api\/ai/, ""),
    configure: (proxy) => {
      proxy.on("proxyReq", (proxyReq) => {
        if (devAuthorization) {
          proxyReq.setHeader("authorization", devAuthorization);
        } else {
          proxyReq.removeHeader("authorization");
        }
      });
    },
  };

  return {
    server: {
      host: "::",
      port: 8080,
      proxy: { "/api/ai": aiProxy },
    },
    preview: {
      proxy: { "/api/ai": aiProxy },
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
  };
});
