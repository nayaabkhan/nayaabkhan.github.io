import type { APIRoute } from "astro";

// Search, AI answers and AI training are all welcome (decided 2026-12-31; see .agentic/work/02-seo-aio).
// The editor and its preview route stay out of search.
export const GET: APIRoute = ({ site }) =>
  new Response(
    [
      "User-agent: *",
      "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
      "Allow: /",
      "Disallow: /admin/",
      "Disallow: /tina-island/",
      "",
      `Sitemap: ${new URL("/sitemap.xml", site).href}`,
      "",
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
