// Runs after `cf deploy` (the Workers Builds deploy command) so the new build's PDF is rendered and stored
// before any visitor asks for it. Never fails the deploy: a visitor's first request would render it anyway.
import { readFileSync } from "node:fs";

const cv = JSON.parse(readFileSync("content/cv.json", "utf8"));
const name = (cv.intro?.name ?? "CV").trim();
// Must match src/lib/pdf.ts.
const file = `${name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}-CV.pdf`;
const site = (process.env.SITE_URL || "https://nayaab.dev").replace(/\/$/, "");
const url = `${/^https?:\/\//.test(site) ? site : `https://${site}`}/${file}`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(10_000); // let the new version take traffic first

for (let attempt = 1; attempt <= 4; attempt++) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
    const bytes = (await res.arrayBuffer()).byteLength;
    if (res.ok && res.headers.get("content-type")?.includes("application/pdf")) {
      console.log(`PDF ready: ${url} (${bytes} bytes)`);
      process.exit(0);
    }
    console.log(`Attempt ${attempt}: ${res.status}; retrying`);
  } catch (error) {
    console.log(`Attempt ${attempt}: ${error.message}; retrying`);
  }
  await sleep(12_000); // Browser Run allows one Quick Action every 10 seconds on the free plan
}
console.log(`PDF not warmed; the first visitor will render it: ${url}`);
