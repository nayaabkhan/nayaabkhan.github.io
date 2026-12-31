# 02 — Make the CV SEO and AIO friendly

Roadmap item 3. Status: **done (2026-12-31)**.

## Goal

When someone searches for Nayaab Khan, or asks an AI tool about him, they should find nayaab.dev and get accurate,
current facts from it. A shared link should show a good preview. Everything is generated from `content/cv.json`,
so edits in Tina flow into search results, AI answers and previews with no extra work.

## Decisions (2026-12-31)

| Topic | Decision |
| --- | --- |
| AI use of content | Allow all: `Content-Signal: search=yes, ai-input=yes, ai-train=yes`. |
| Profile links | GitHub (https://github.com/nayaabkhan) and LinkedIn (https://www.linkedin.com/in/nayaab/). |
| Where profile links show | As rows in the existing contact list, editable in Tina. They also feed structured data (`sameAs`). |
| Social preview image | Generated at build from the CMS (name, subtitle, roles) in the site's fonts and colours. |
| Source of truth | Every output below is generated from `content/cv.json` at build time. Nothing is maintained by hand. |

## Current state (checked 2026-12-31)

- `<head>` has a title and description only: no canonical URL, no Open Graph or Twitter tags, no structured data.
- Two `<h1>`s: "CV of Nayaab Khan" in the header and the name in the intro.
- `/robots.txt` is Cloudflare's default Content Signals preamble with no rules. No sitemap, no `llms.txt`, no favicon.
- `og.png` exists but is unused and outdated (old roles, old design).
- `/admin` (the Tina editor) is crawlable.
- AI crawlers' user agents get a 200 from nayaab.dev (Cloudflare can still block real crawlers by network; see below).

## What we'll build

### Search engines

- `<link rel="canonical" href="https://nayaab.dev/">`.
- Structured data (JSON-LD): a `ProfilePage` whose `mainEntity` is a `Person`, with name, description (subtitle),
  url, email, telephone, country, `alumniOf` (education), `knowsAbout` (skills and technical items),
  `sameAs` (profile links) and `dateModified` (the "Last updated" date).
- One `<h1>` (the name). The header title becomes a non-heading element, with no visual change.
- `/sitemap.xml` with the single page and its last-modified date.
- `/robots.txt`: allow everything except `/admin/` and `/tina-island/`, state the content signals, link the sitemap.
- `/admin/` also sends `X-Robots-Tag: noindex`, so it stays out of search even if linked from elsewhere.

### AI tools (AIO)

- `/llms.txt`: the whole CV as clean Markdown (it's short enough to give in full), generated from the content.
  Linked from the page with `<link rel="alternate" type="text/markdown">`.
- The same JSON-LD and semantic HTML as above, which AI tools also read.
- Content signals that allow search, AI answers and training.

### Link previews

- Open Graph and Twitter tags: title, description, url, image, `og:type=profile`, `summary_large_image`.
- `og.png` (1200×630) generated at build from name, subtitle and roles, in Mrs Eaves and Output Sans on the
  site's parchment background.

## Slices

1. **Head metadata.** Canonical, Open Graph/Twitter tags (pointing at the existing `og.png` for now), JSON-LD,
   single `<h1>`. *Done when:* page is pixel-identical; JSON-LD parses and has the fields above.
2. **Crawl files.** `robots.txt`, `sitemap.xml`, `noindex` on `/admin/`. *Done when:* all three are live and correct.
3. **`llms.txt`.** *Done when:* it's live, complete, and matches the page's content.
4. **Profile links.** GitHub and LinkedIn rows in the contact list; `sameAs` comes from contact links to other
   sites. *Done when:* they show on the page, are editable in Tina, and appear in `sameAs`.
5. **Generated preview image.** *Done when:* `og.png` reflects the current CMS content after each deploy.

### Progress

- [x] Slice 1: head metadata (`src/pages/index.astro`, `src/lib/seo.ts`). Pixel-identical to the live site at 1280/800/390.
- [x] Slice 2: `src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts`, `public/_headers` (merged with the adapter's own rules).
- [x] Slice 3: `src/pages/llms.txt.ts` from `src/lib/cv-markdown.ts`, which reads `content/cv.json` directly (rich text is
      already Markdown there). "Last updated" formatting is shared via `src/lib/updated.ts`.
- [x] Slice 4: GitHub and LinkedIn rows in `contact`; external contact links open in a new tab; `sameAs` comes from them.
      Five contact entries overflowed the desktop row (at every width, even 1920px), so the row layout now starts at
      75rem with 2rem padding and content-sized columns; below that, the stacked list. No overflow or wrapping from
      961px to 1920px.
- [x] Slice 5: `scripts/generate-og.mjs` (satori + resvg) runs before every build (`npm run assets`) and before
      `npm run dev`. `public/og.png` is generated and git-ignored.
- [x] Deployed (`01b95f0`) and checked live: head tags and JSON-LD, `robots.txt` (served as ours, no Cloudflare
      preamble), `sitemap.xml`, `llms.txt`, `og.png` (generated on Cloudflare's Linux build machines),
      `X-Robots-Tag: noindex, nofollow` on `/admin/` only.

## Things you need to do

- [x] Send your LinkedIn profile URL.
- [x] In Cloudflare → **Security** → **Settings** → **AI Crawler and Agent access policies**: confirm Search, Agent
      and Training are all set to allow. A *Block* or *Disallow* there would make Cloudflare block those crawlers at
      the edge and override our `robots.txt`.
- [ ] After launch, optionally submit `https://nayaab.dev/sitemap.xml` in Google Search Console and Bing Webmaster
      Tools, which also show how the site appears in search.

## Out of scope

- A favicon. It's visible in search results, but it's a design decision; it can be its own small task.
- The "Download PDF" button (roadmap item 5).
