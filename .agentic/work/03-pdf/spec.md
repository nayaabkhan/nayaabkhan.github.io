# 03 — Make the CV downloadable as a PDF

Roadmap item 5. Status: **done (2026-12-31)**.

## Goal

"Download PDF" downloads `Nayaab-Khan-CV.pdf`: an A4 print version of the CV that always matches the live site,
with no manual step after content edits.

## Decisions (2026-12-31)

| Topic | Decision | Why |
| --- | --- | --- |
| Approach | A real PDF file, rendered by Cloudflare Browser Run (hosted headless Chrome) from the live page | Visitors get a file in one click; Chrome gives the same result everywhere. |
| When it's rendered | On the first request after each deploy, then stored | Cloudflare's build image has no browser (no Chrome, none of its system libraries), so it can't be built in CI. |
| Storage | Workers KV, keyed by build | Cloudflare's Cache API is per data centre; KV is global, so one render per deploy serves everyone. `cf deploy` creates the namespace. |
| Paper | A4 | Standard where your past teams were (India, Europe, UK, Australia). |
| Design | The site's print version: same content, fonts and order | One design to maintain; print CSS adapts it for paper. |

Free-plan limits: Browser Run allows 10 browser-minutes a day and one Quick Action every 10 seconds; one render takes
a few seconds. KV's free tier (1,000 writes a day) is far more than one write per deploy.

## What we'll build

### Print stylesheet (`@media print`)

- A4 with comfortable margins (`@page`).
- Hidden: header nav, mobile nav, "Download PDF" button, background textures (grid, noise), gutters.
- Ink on white; links keep their colour subtly and stay clickable in the PDF.
- No page break inside a highlight card, a role, a skill card or an education entry; headings stay with what follows.
- Footer ("Last updated") kept, so a printed copy shows its date.
- Also improves the browser's own print/"Save as PDF" for free.

### PDF route

- `GET /Nayaab-Khan-CV.pdf` (filename from the CMS name), an on-demand route like `/tina-island`.
- Looks up the PDF for the current build in KV; if missing, renders the live page with Browser Run's `pdf` Quick
  Action (A4, print media), stores it in KV (expires after 30 days), and returns it.
- `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="Nayaab-Khan-CV.pdf"`.
- If rendering fails (e.g. the 10-second rate limit is hit by two simultaneous first requests), respond 503 with
  `Retry-After` rather than a broken file.
- The deploy command requests the PDF once after deploying, so it's rendered before any visitor asks for it.
- Bindings in `cloudflare.config.ts`: `BROWSER` (Browser Run) and a KV namespace.

### Button

- "Download PDF" becomes a link to the PDF (`download` attribute), keeping its current look.

## Slices

1. **Print stylesheet.** *Done when:* Chrome's print-to-PDF of the page gives a clean A4 document (checked page by
   page), and the screen version is pixel-identical.
2. **PDF route, storage and button.** *Done when:* locally, the route returns a valid PDF and a second request is
   served from storage.
3. **Deploy.** *Done when:* the live button downloads the current PDF, a content edit produces an updated PDF, and the
   deploy warms it.

### Progress

- [x] Slice 1: print stylesheet at the end of `public/styles.css`. 4 A4 pages; screen pixel-identical at 1280/800/390.
  Findings that shaped it:
  - The page linked the stylesheet with `media="screen"`, so nothing applied in print. Now it applies to all media.
  - A4 content is ~680px wide, so none of the desktop media queries match in print; print rules set the layout.
  - Chrome moves whole grids to the next page and ignores `break-after` inside grids, so in print sections and
    experience entries use block flow, and card grids become wrapping flex rows. (Inline-block cards were tried
    first: their container came out shorter than its last row, so cards overlapped the section border. Cause not
    pinned down; turning off `text-box` trimming didn't fix it. Flex rows measure correctly.)
  - `text-box: trim-both` makes small gaps read as none, so print spacing is 2rem, like the screen.
  - Preview locally via DevTools `Page.printToPDF` with `preferCSSPageSize: true`; Chrome's `--print-to-pdf`
    ignores `@page { size }` and prints US Letter.
- [x] Slice 2: route `src/pages/[file].pdf.ts`, file name from `src/lib/pdf.ts`, bindings `BROWSER` and `PDF_STORE`
  in `cloudflare.config.ts`, `__BUILD_ID__` keys the stored PDF. The button is now a link (`download`), pixel-identical.
  Tested with `astro preview`: first request rendered a 4-page A4 PDF (175s, nearly all of it the local emulator's
  one-time Chrome download), second request served from KV in 7ms with identical bytes, wrong file name 404.
  `scripts/warm-pdf.mjs` (`npm run warm-pdf`) requests the PDF after deploy, retrying past the rate limit.
- [~] Slice 3: deploy command set to `npx cf deploy --prebuilt && npm run warm-pdf`; first deploy (`746ea02`)
  provisioned KV and warmed the PDF, but Browser Run rendered with **screen** media (6 pages, nav and gutters),
  unlike local Chrome. Fixed with `emulateMediaType: "print"` (`d76f6c8`): the live PDF is the 4-page A4 print
  version, warmed by the deploy and served from KV in under a second.

## Things you need to do

- Nothing expected. Browser Run and KV are available on the Workers Free plan, and `cf deploy` provisions the KV
  namespace. If the first deploy reports that Browser Run needs enabling on the account, that's a dashboard click.

## Out of scope

- A condensed, separately designed PDF.
