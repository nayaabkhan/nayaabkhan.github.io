# Background

This constitution file should be kept updated with any new decisions.

# Project

This project holds the CV of Nayaab Khan.

- Live: https://nayaab.dev (Cloudflare custom domain, declared in `cloudflare.config.ts`; the `workers.dev` URL is off)
- Editor (TinaCMS): `/admin` on the live site
- https://nayaabkhan.github.io redirects to the live site, keeping the path and `#section`.
- https://www.nayaab.dev redirects (301) to https://nayaab.dev: a proxied `A www 192.0.2.1` DNS record plus a
  Cloudflare Redirect Rule (`http*://www.nayaab.dev/*` → `https://nayaab.dev/${2}`), both set in the dashboard, not in the repo.

# Design principles

1. Readability trumps everything.
2. No typical AI design tropes, e.g. eyebrows (small kicker labels above headings).
3. Simple theme; information architecture and content come before style.

The design is heavily inspired by zed.dev.

# Tech stack

- **Astro 7**, static output. Pages are prerendered.
- **TinaCMS** on Tina Cloud for visual editing. Content is stored in Git; every save in the editor is a commit on `master`.
- **Cloudflare Workers** hosting (`@astrojs/cloudflare`, `cloudflare.config.ts`), built and deployed by Workers Builds.
- **Plain CSS**, originally hand-written. No CSS framework. Page-wide styles live in `public/styles.css`; a component's
  own styles live in its `<style>` block, inside `@layer components` (see Decisions).

## Decisions

- 2026-12-31: Astro + TinaCMS (Tina Cloud) for a Git-based visual editor (task `01-cms`).
- 2026-12-31: Cloudflare Workers instead of GitHub Pages. Tina's Astro visual editor needs one on-demand route
  (`/tina-island`) to re-render sections with unsaved edits, and GitHub Pages is static-only.
- 2026-12-31: All content in one document, `content/cv.json`; the page renders from it, so content edits never touch markup.
- 2026-12-31: "Last updated" comes from the last commit to `content/cv.json`, not from an edited field.
- 2026-12-31: The phone number stays on the public site.
- 2026-12-31: The site lives at https://nayaab.dev only; github.io redirects there and the `workers.dev` URL is disabled.
- 2026-12-31: Search, AI answers and AI training are all allowed (`Content-Signal: search=yes, ai-input=yes, ai-train=yes`).
  Cloudflare's AI Crawler and Agent access policies must stay on allow, or Cloudflare blocks crawlers at the edge
  and prepends its own rules to `robots.txt` (task `02-seo-aio`).
- 2026-12-31: Profile links (GitHub, LinkedIn) are contact rows; contact links to other sites become schema.org `sameAs`.
- 2026-12-31: "Download PDF" serves `/Nayaab-Khan-CV.pdf`, rendered by Cloudflare Browser Run from the live page's
  print stylesheet on first request after a deploy, stored in KV per build, and warmed by the deploy command (task `03-pdf`).
- 2026-12-31: SEO/AIO outputs (meta tags, JSON-LD, `robots.txt`, `sitemap.xml`, `llms.txt`, `og.png`) are all generated
  from `content/cv.json` at build time. Never hand-maintain them.
- 2027-01-02: Front-end markup is being split into Astro components that own their styles (task `05-components`).
  Component `<style>` blocks wrap their rules in `@layer components`. Astro's scoping adds an attribute to every
  selector, which would beat page rules in `styles.css` (e.g. `.nav-mobile { display: none }`); unlayered rules
  always win over layered ones, so page styles can still adjust a component.

# Project map

| What | Where |
| --- | --- |
| Content | `content/cv.json` |
| Content schema | `tina/collections/cv.ts`, `tina/config.ts` |
| Page and rendering | `src/pages/index.astro`, `src/components/CvBody.astro` |
| Rich-text rendering | `src/components/rich/` (`RichText`, `BulletList`, `Link`, `Inline`) |
| Layout components | `src/components/layout/` (`Section`: full-width band with gutters) |
| Visual-editing route | `src/pages/tina-island/[name].ts`, `src/lib/islands.ts`, `src/lib/data.ts` |
| Styles, fonts, images | `public/`; component styles in each component's `<style>` |
| SEO and AIO | `src/lib/seo.ts` (JSON-LD), `src/pages/{robots.txt,sitemap.xml,llms.txt}.ts`, `src/lib/cv-markdown.ts` |
| Preview image | `scripts/generate-og.mjs` → `public/og.png` (generated, git-ignored) |
| Response headers | `public/_headers` (merged with the Cloudflare adapter's own rules) |
| PDF | `src/pages/[file].pdf.ts`, `src/lib/pdf.ts`, `scripts/warm-pdf.mjs`; print styles at the end of `public/styles.css` |
| Build and hosting config | `astro.config.mjs`, `cloudflare.config.ts`, `scripts/stage-tina-bridge.mjs` |
| github.io redirect | `github-pages/`, `.github/workflows/github-pages-redirect.yml` |

A new content field touches three places together: the schema, `content/cv.json` and `CvBody.astro`.

# Commands

- `npm run dev`: site at http://localhost:4321, editor at http://localhost:4321/admin/.
  Agents must run `ASTRO_DEV_BACKGROUND=0 npm run dev`: Astro 7 backgrounds `astro dev` when it detects an agent,
  which makes `tinacms dev` exit and take the local content API (port 4001) down.
- `npm run build:local`: offline build, no Tina Cloud needed. Output in `.cloudflare/output/v1/workers/default/assets`.
  Set `SITE_URL=https://nayaab.dev` to get production URLs in canonical tags, the sitemap and `llms.txt`.
- `npm run assets`: generates `public/og.png` and stages Tina's bridge; part of every build.
- `npm run build`: production build; needs `TINA_TOKEN`. CI runs it.
- Cloudflare builds: `npx cf workers scripts search --name nayaabkhan-github-io` gives the Worker's tag, then
  `npx cf builds list --worker <tag>` and `npx cf builds logs <build-uuid>`.

# Deployment

- **Every push to `master` deploys to production** (Workers Builds: `npm run build`, then
  `npx cf deploy --prebuilt && npm run warm-pdf`).
  Ask before pushing. Preview builds are off.
- Tina saves commit to `master` on GitHub, so run `git pull` before working locally.
- Secrets (`TINA_TOKEN`) live in Cloudflare's build settings, never in the repo. The Tina client ID is public.
- Build variable `SITE_URL=https://nayaab.dev`. Tina Cloud must list https://nayaab.dev in the project's site URLs for `/admin` login.

# Gotchas

- Tina's editor shows nothing for a `rich-text` field with `list: true`. Bullet lists are one rich-text field holding a
  Markdown list, rendered by `BulletList.astro`.
- `compressHTML` (on) removes whitespace that contains a line break between inline elements. Write meaningful spaces
  explicitly, e.g. `{" "}`.
- Wrappers that exist only for the CMS (`.cv-island`, `.rich-text`) use `display: contents`. CSS child selectors
  (`> p`) must look through them, and Tina can't outline them for click-to-edit; put `data-tina-field` on a real box.
- Tina's integration writes `admin/bridge.js` where the Cloudflare adapter doesn't deploy from; the build scripts run
  `scripts/stage-tina-bridge.mjs` first. Keep it in both `build` and `build:local`.
- `@astrojs/cloudflare` 15 reads `cloudflare.config.ts` and refuses Wrangler config files; don't add `wrangler.jsonc`.
- npm 11 blocks dependency install scripts; nothing in the build needs them.
- satori (preview image) adds padding on top of `width: 100%`, pushing content off-centre; cap children's widths
  instead. It reads `.woff`, not `.woff2`.
- Print: Chrome moves whole grids to the next page and ignores `break-after` inside them; print styles use block
  flow and wrapping flex instead. Preview print with DevTools `Page.printToPDF` + `preferCSSPageSize` (the
  `--print-to-pdf` flag ignores `@page` size). Keep the stylesheet link without `media="screen"`.
- Locally, Browser Run's binding downloads its own Chrome on first use (minutes); `astro preview` emulates it and KV.
- Browser Run renders with screen media by default (local Chrome uses print); the PDF route must pass
  `emulateMediaType: "print"`.
- `content/cv.json` is written by Tina with 2-space JSON and no trailing newline; keep that format in scripted edits.

# Verification

Any change that shouldn't alter the page's look gets a pixel comparison against the previous build: headless Chrome
screenshots at 1280px, 800px and 390px wide, compared byte for byte. Investigate every difference.

# Roadmap

1. Make the CV editable using a Git-based, preferably visual, CMS like TinaCMS. If needed deploy it to Cloudflare for make the CMS editor work. **Done 2026-12-31** (see `.agentic/work/01-cms/spec.md`).
  1.1 Page title and subtitle
  1.2 Roles
  1.3 Contact details
  1.4 Section headings and text
  1.5 Highlights: Add, remove, edit
  1.6 Experience: Add, remove, edit
  1.7 Skills: Add, remove, edit
  1.8 Technical: Add, remove, edit
  1.9 Education: Add, remove, edit
  1.10 Automatically update last updated date
2. Refactor repeated styles
3. Make it SEO and AIO friendly
4. Add some background textures like on the header (grid)
5. Make it downloadable in PDF format

# Task management

For each new task we begin, record it in the `.agentic/work` folder with a `spec.md` file with all the specifications and tasks.
