// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://nayaabkhan.github.io",
  // Keep the whitespace around inline elements (links, abbr) that sit on their own line.
  compressHTML: false,
});
