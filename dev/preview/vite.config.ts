import { resolve } from "path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

export const PREVIEW_PORT = 5174;

const root = resolve(import.meta.dirname, "../../src");

/** Serves the new tab as a plain web page, for the website's adminland. Never part of a build. */
export default defineConfig({
  // The repo root, so Tailwind finds the classes in src/. The page is at /dev/preview/.
  root: resolve(import.meta.dirname, "../.."),
  server: { port: PREVIEW_PORT, strictPort: true },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "webextension-polyfill": resolve(import.meta.dirname, "browser-stub.ts"),
      "@/assets": resolve(root, "assets"),
      "@/pages": resolve(root, "pages"),
      "@/src": root,
    },
  },
});
