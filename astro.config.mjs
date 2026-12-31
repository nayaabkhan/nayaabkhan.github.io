// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import tina from "@tinacms/astro/integration";
import { tinaAdminDevRedirect } from "@tinacms/astro/vite";

// SITE_URL may be given as a bare host (e.g. example.workers.dev); Astro needs a full URL.
function siteUrl() {
  const url = process.env.SITE_URL?.trim();
  if (!url) return "http://localhost:4321";
  return /^https?:\/\//.test(url) ? url : `https://${url}`;
}

export default defineConfig({
  site: siteUrl(),
  // Every page is prerendered. The only on-demand route is /tina-island, which
  // re-renders sections with unsaved edits for Tina's visual editor.
  output: "static",
  // The CV has no optimised images and no sessions, so skip the Images and KV
  // bindings the adapter would otherwise provision.
  adapter: cloudflare({ imageService: "passthrough" }),
  session: false,
  integrations: [tina()],
  vite: {
    plugins: [tinaAdminDevRedirect()],
    ssr: { noExternal: ["@tinacms/astro", "@tinacms/bridge"] },
  },
});
