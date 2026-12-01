import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));
export default defineConfig({
  root: path("./"),
  publicDir: path("../../public/pixel-journey/"),
  base: "./",
  build: {
    outDir: path("../../.cache/pixel-journey-demo/"),
    emptyOutDir: true,
  },
  preview: { host: "127.0.0.1" },
});
