import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { tresci } from "./scripts/tresci.mjs";

const dir = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  base: "./", // działa pod każdą nazwą repozytorium na GitHub Pages
  plugins: [tresci(), svelte()],
  resolve: { alias: { "@content": dir("./content"), "@": dir("./src") } },
});
