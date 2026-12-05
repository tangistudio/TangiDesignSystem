import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import type { Plugin } from "vite";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// "Check again" on the Apps page: runs scripts/apps-check.mjs and returns every app's drift (dev server only).
const appsCheck = (): Plugin => ({
  name: "tangi-apps-check",
  configureServer(server) {
    server.middlewares.use("/__apps-check", (_req, res) => {
      execFile(process.execPath, [r("../scripts/apps-check.mjs"), "--stdout"], { maxBuffer: 64 * 1024 * 1024 }, (err, out) => {
        res.setHeader("Content-Type", "application/json");
        res.statusCode = err ? 500 : 200;
        res.end(err ? JSON.stringify({ error: String(err.message) }) : out);
      });
    });
  },
});

// The showcase reads the components from source (instant HMR) and the CSS/tokens from dist (run `pnpm build` after editing tokens).
export default defineConfig({
  root: r("."),
  publicDir: r("../assets"),
  plugins: [
    react(),
    tailwindcss(),
    appsCheck(),
  ],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@tangi/design/react": r("../src/react/index.ts"),
      "@tangi/design/icons": r("../src/react/icons-all.ts"),
      "@tangi/design/tokens": r("../dist/tokens.js"),
    },
  },
  server: { port: 5199, fs: { allow: [r(".."), r("../../Tangi Flags")] } },
  // The Icons page lazily loads the whole Hugeicons set (~6,000 icons) on purpose.
  build: { chunkSizeWarningLimit: 8000 },
});
