import { bindings, defineConfig } from "cf/config";

// Cloudflare Worker that serves the static site plus the Tina visual-editing
// route (/tina-island). `nodejs_compat` exposes `node:async_hooks`, which that route needs.
// TINA_TOKEN is a secret: set it in the Cloudflare dashboard, never here.
export default defineConfig({
  worker: {
    name: "nayaabkhan-github-io",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    // The site's only public address. Declaring a domain turns off the
    // <name>.<subdomain>.workers.dev URL (workersDev defaults to false).
    domains: ["nayaab.dev"],
    env: {
      // Browser Run renders the downloadable PDF; KV keeps one copy per build (src/pages/[file].pdf.ts).
      // `cf deploy` creates the KV namespace on first deploy.
      BROWSER: bindings.browser(),
      PDF_STORE: bindings.kv(),
    },
  },
});
