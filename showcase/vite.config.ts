import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Plugin } from "vite";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// "Check again" on the Apps page: runs scripts/apps-check.mjs and returns every app's drift (dev server only).
const appsCheck = (): Plugin => ({
  name: "tangi-apps-check",
  configureServer(server) {
    server.middlewares.use("/__apps-check", (_req, res) => {
      // A dev-server overlay may inject a temporary preload into NODE_OPTIONS and later remove it.
      // Keep live preloads, but don't pass a missing overlay preload to the independent scanner.
      const env = { ...process.env };
      if (env.NODE_OPTIONS) env.NODE_OPTIONS = env.NODE_OPTIONS.replace(/(^|\s)--import(?:=|\s+)(file:\/\/[^\s]*\/realms-vite-overlay-[^/\s]+\/preload\.mjs)(?=\s|$)/g, (match, space: string, url: string) => {
        try { return existsSync(fileURLToPath(url)) ? match : space; } catch { return match; }
      }).trim();
      execFile(process.execPath, [r("../scripts/apps-check.mjs"), "--stdout"], { maxBuffer: 64 * 1024 * 1024, env }, (err, out) => {
        res.setHeader("Content-Type", "application/json");
        res.statusCode = err ? 500 : 200;
        res.end(err ? JSON.stringify({ error: String(err.message) }) : out);
      });
    });
  },
});

// Save in the Tangi & Friends builder: writes one friend's look into showcase/src/pages/cast.json (dev server only).
const castSave = (): Plugin => ({
  name: "tangi-cast-save",
  configureServer(server) {
    server.middlewares.use("/__cast-save", (req, res) => {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        try {
          if (req.method !== "POST") throw new Error("POST only");
          const { name, r: next } = JSON.parse(body);
          const file = r("src/pages/cast.json");
          const cast = JSON.parse(readFileSync(file, "utf8")) as { name: string; r: Record<string, unknown> }[];
          const friend = cast.find((c) => c.name === name);
          const keys = ["name", "legs", "legLength", "arms", "feet", "tilt"];
          if (!friend || next?.name !== name || keys.some((k) => !(k in next))) throw new Error("Unknown friend or look");
          friend.r = Object.fromEntries(keys.map((k) => [k, next[k]]));
          writeFileSync(file, `[\n  ${cast.map((c) => JSON.stringify(c).replace(/":/g, '": ').replace(/,"/g, ', "')).join(",\n  ")}\n]\n`);
          res.statusCode = 200;
          res.end("{}");
        } catch (e) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: String((e as Error).message) }));
        }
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
    castSave(),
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
