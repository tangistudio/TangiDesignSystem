import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The showcase reads the components from source (instant HMR) and the CSS/tokens from dist (run `pnpm build` after editing tokens).
export default defineConfig({
  root: r("."),
  publicDir: r("../assets"),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@tangi/design/react": r("../src/react/index.ts"),
      "@tangi/design/tokens": r("../dist/tokens.js"),
    },
  },
  server: { port: 5199 },
});
