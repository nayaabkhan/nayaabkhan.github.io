// The CV as a PDF. Cloudflare's build machines have no browser, so the PDF is rendered on demand by Browser Run
// (hosted headless Chrome) from the live page's print stylesheet, then kept in KV for the rest of this build.
// The deploy command requests it once, so visitors are served the stored copy. See .agentic/work/03-pdf.
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { pdfFileName } from "../lib/pdf";

export const prerender = false;

type Bindings = {
  BROWSER: { quickAction(action: "pdf", options: Record<string, unknown>): Promise<Response> };
  PDF_STORE: {
    get(key: string, type: "arrayBuffer"): Promise<ArrayBuffer | null>;
    put(key: string, value: ArrayBuffer, options?: { expirationTtl?: number }): Promise<void>;
  };
};

// One PDF per build: a new deploy (e.g. after a content edit) gets a fresh render.
const storeKey = `cv-pdf:${__BUILD_ID__}`;

async function render(pageUrl: string): Promise<ArrayBuffer> {
  const response = await (env as unknown as Bindings).BROWSER.quickAction("pdf", {
    url: pageUrl,
    gotoOptions: { waitUntil: "networkidle0" }, // wait for the web fonts
    emulateMediaType: "print", // Browser Run renders with screen media by default; the layout lives in @media print
    pdfOptions: { format: "a4", preferCSSPageSize: true, printBackground: false },
  });
  if (!response.ok) throw new Error(`Browser Run responded ${response.status}: ${await response.text()}`);
  return response.arrayBuffer();
}

export const GET: APIRoute = async ({ params, request }) => {
  if (`${params.file}.pdf` !== pdfFileName) return new Response("Not Found", { status: 404 });

  const store = (env as unknown as Bindings).PDF_STORE;
  let pdf = await store.get(storeKey, "arrayBuffer");
  if (!pdf) {
    try {
      pdf = await render(new URL("/", request.url).href);
      await store.put(storeKey, pdf, { expirationTtl: 60 * 60 * 24 * 30 });
    } catch (error) {
      // E.g. two first requests at once hit Browser Run's one-request-per-10-seconds limit.
      console.error("PDF render failed:", error);
      return new Response("The PDF is being prepared. Please try again in a few seconds.", {
        status: 503,
        headers: { "Retry-After": "10", "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  }

  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${pdfFileName}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
};
