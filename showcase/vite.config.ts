import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The showcase reads the components from source (instant HMR) and the CSS/tokens from dist (run `pnpm build` after editing tokens).
export default defineConfig({
  root: r("."),
  publicDir: r("../assets"),
  plugins: [
    react(),
    tailwindcss(),
    // Temporary (Nov 21): serves the Mac's SF Pro Rounded so the Shortcuts page can preview round keycaps in Chrome.
    // Safari and Voice reach it as ui-rounded; Chrome can't. Preview only, never shipped.
    {
      name: "sf-rounded-preview",
      configureServer(server) {
        server.middlewares.use("/__sf-rounded.ttf", (_req, res) => {
          res.setHeader("Content-Type", "font/ttf");
          res.end(readFileSync("/System/Library/Fonts/SFNSRounded.ttf"));
        });
      },
    },
    // Temporary (Nov 18): the Voice vs design system page saves its picks here, so the agent can read them.
    {
      name: "voice-vs-picks",
      configureServer(server) {
        server.middlewares.use("/__voice-vs-picks", (req, res) => {
          let body = "";
          req.on("data", (c) => (body += c));
          req.on("end", () => {
            writeFileSync(r("../proposals/voice-vs-picks.json"), body);
            res.end("ok");
          });
        });
      },
    },
  ],
  resolve: {
    alias: {
      "@tangi/design/react": r("../src/react/index.ts"),
      "@tangi/design/icons": r("../src/react/icons-all.ts"),
      "@tangi/design/tokens": r("../dist/tokens.js"),
    },
  },
  server: { port: 5199 },
  // The Icons page lazily loads the whole Hugeicons set (~6,000 icons) on purpose.
  build: { chunkSizeWarningLimit: 8000 },
});
