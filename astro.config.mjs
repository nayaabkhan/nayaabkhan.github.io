// @ts-check
import { execSync } from "node:child_process";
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

// When content/cv.json last changed, for the "Last updated" footer. Read here,
// in Node, because pages prerender in Cloudflare's runtime, which can't run git.
// CI clones may be shallow, which would hide the commit; fetch full history then.
function contentLastUpdated() {
  const sh = (cmd) => execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  try {
    if (sh("git rev-parse --is-shallow-repository") === "true") sh("git fetch --unshallow --quiet");
    const date = sh("git log -1 --format=%cI -- content/cv.json");
    if (date) return date;
  } catch {
    // No git available: fall through to the build date.
  }
  return new Date().toISOString();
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
    define: {
      __CONTENT_UPDATED__: JSON.stringify(contentLastUpdated()),
      // Unique per build; keys the stored PDF so each deploy renders a fresh one.
      __BUILD_ID__: JSON.stringify(`${process.env.WORKERS_CI_COMMIT_SHA ?? "local"}-${Date.now()}`),
    },
    plugins: [tinaAdminDevRedirect()],
    ssr: { noExternal: ["@tinacms/astro", "@tinacms/bridge"] },
  },
});
