import type { APIRoute } from "astro";
import { cvMarkdown } from "../lib/cv-markdown";
import { formatUpdated } from "../lib/updated";

// The whole CV as Markdown for AI tools (https://llmstxt.org), regenerated from the content on every build.
export const GET: APIRoute = ({ site }) =>
  new Response(cvMarkdown(new URL("/", site).href, formatUpdated(__CONTENT_UPDATED__).label), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
