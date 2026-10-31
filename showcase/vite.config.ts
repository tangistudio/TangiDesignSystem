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
      "@tangi/design/icons": r("../src/react/icons-all.ts"),
      "@tangi/design/tokens": r("../dist/tokens.js"),
      // shadcn copies on the Compare page use next-themes; point it at our theme.
      "next-themes": r("./src/shadcn/next-themes.ts"),
    },
  },
  server: { port: 5199 },
  // The Icons page lazily loads the whole Hugeicons set (~6,000 icons) on purpose.
  build: { chunkSizeWarningLimit: 8000 },
});
