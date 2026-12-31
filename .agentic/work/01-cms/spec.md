# 01 — Make the CV editable with TinaCMS

Roadmap item 1. Status: **done (2026-12-31)**. Tina Cloud client ID: `1ba88d0f-e144-4ae7-b87f-3d9cacd2caa5` (public).

## Goal

Edit every piece of CV content in a visual, Git-backed CMS, without touching HTML,
and have the live site update on its own after each save.

## Decisions

| Topic       | Decision                     | Why                                                                                          |
| ----------- | ---------------------------- | -------------------------------------------------------------------------------------------- |
| Framework   | Astro, static output         | Keeps the hand-written HTML and `styles.css` almost unchanged; Tina supports Astro.          |
| CMS backend | Tina Cloud                   | Handles auth and commits to GitHub.                                                          |
| Hosting     | Cloudflare Workers (changed 2026-12-31, was GitHub Pages) | Tina's Astro visual editor needs one on-demand route (`/tina-island`) to re-render sections with unsaved edits; GitHub Pages is static-only, so the editor would not start there. Pages are still prerendered; the Worker serves them as static assets. |
| Content     | One document, `content/cv.json` | The CV is one page; a single document maps 1:1 to the visual editor's page.               |
| Last updated | Derived at build time from the last Git commit touching `content/` | Nobody has to remember to change it. |

Constraints carried over: readability first, monochrome, no AI design tropes, IA before style
(see memory: CV redesign principles). The rendered page must look the same as today after migration.

## Content model

All headings are editable. Section nav is derived from the sections, not edited separately.

- **meta**: page title, meta description, header title
- **intro**: name, subtitle, roles (list of strings)
- **contact**: list of `{ label, value, href? }` (Based in, Email, Phone)
- **about**: heading, body (rich text, links)
- **highlights**: heading, intro (rich text), items:
  `{ title, year, outcome, body (rich text), quote? { text, author, date, url } }`
- **experience**: heading, companies:
  `{ name, location, start, end, roles: [{ title, period?, summary?, bullets (rich text bulleted list) }] }`
  (a company with one role renders like today's single-role entries)
- **skills**: heading, cards: `{ title, bullets (rich text bulleted list), tools (list of strings) }`
- **technical**: heading, groups: `{ label, items (list of strings) }`
- **education**: heading, items: `{ qualification, institution, year }`
- **footer**: "Last updated" — computed, not edited

Lists support add, remove, edit and reorder in Tina.

## Slices

Each slice ends in a working, deployable site.

1. **Port to Astro, no visual change.** Move `index.html` into an Astro page and keep `styles.css`,
   fonts and images as static assets.
   *Done when:* the built HTML matches today's page in a visual diff.
   - [x] Astro 7 project; page at `src/pages/index.astro`, static assets in `public/`.
   - [x] Screenshots pixel-identical to the pre-migration page at 1280px and 390px.
   - [x] GitHub Pages source switched to "GitHub Actions" (by Nayaab), so the old site stays live until replaced.
   - [x] The GitHub Pages workflow was removed (superseded by Cloudflare). Until slice 3 the old site stays live on github.io.
2. **Content from a file.** Extract all content into `content/cv.json` with a Tina schema, then
   render the page from it. Tina runs locally (`tinacms dev`) for editing.
   *Done when:* every field in the content model can be edited locally and the page still matches.
   - [x] Schema `tina/collections/cv.ts`, content `content/cv.json` (rich text stored as Markdown strings).
   - [x] Page renders from `getCv()`; the whole CV is one `<TinaIsland>` (`cv`), endpoint `src/pages/tina-island/[name].ts`.
   - [x] CMS-only wrappers (`.cv-island`, `.rich-text`) use `display: contents`; `.section > p` rule extended to look through `.rich-text`.
   - [x] `compressHTML` back on (default): generated markup must not add whitespace inside links. Spaces that matter are explicit.
   - [x] External links in rich text open in a new tab (custom `a` renderer); no raw HTML is rendered from content.
   - [x] Screenshots pixel-identical to the pre-migration page at 1280px, 800px and 390px.
   - [x] Cloudflare adapter (`@astrojs/cloudflare` 15) with `cloudflare.config.ts` (`nodejs_compat`); Images/KV bindings disabled.
   - [x] Local editor checked in headless Chrome: forms load, preview updates live while typing, Save writes `content/cv.json`.
   - [x] Bullets (experience roles, skills) are one rich-text field holding a Markdown bulleted list, rendered by
     `BulletList.astro` with the click-to-edit marker on the `<ul>`. Tina's editor can't show a `list: true` rich-text
     field: it silently rendered nothing (reported by Nayaab, fixed 2026-12-31).
   - [x] `<abbr>` (OTA) replaced with plain "over-the-air (OTA)": the editor showed it as raw HTML. `content/cv.json` is now in Tina's own formatting (rich text ends in `\n`), so later saves diff cleanly.
   - Note for agents: Astro 7 auto-backgrounds `astro dev` when it detects an agent, which makes `tinacms dev` exit and take
     the content API (port 4001) down. Run `ASTRO_DEV_BACKGROUND=0 npm run dev` instead.
3. **Deploy to Cloudflare with visual editing via Tina Cloud.** Workers Builds connected to the repo, branch `master`:
   | Setting | Value | Why |
   | --- | --- | --- |
   | Build command | `npm run build` | Cloudflare pre-fills `npx cf build`, which skips `tinacms build` (admin + content client). |
   | Deploy command | `npx cf deploy --prebuilt` | Deploys the output of the build step (`.cloudflare/output`). Dry run verified: only the `ASSETS` binding. |
   | Preview command | `npx cf previews deploy` | Cloudflare's default for `cf` projects. |
   | Build secret | `TINA_TOKEN` | Tina Cloud read-only token. Needed at build time; baked into the server bundle for `/tina-island`. |
   | Build variable | `SITE_URL` | The production URL. |
   Tina Cloud: add the production URL to the project's site URLs; it indexes `master` once `tina/tina-lock.json` is pushed.
   - [x] Worker `nayaabkhan-github-io` created by Nayaab, at https://nayaabkhan-github-io.innovace-studio.workers.dev.
     Build settings verified with `cf builds workers get` (look up the tag with `cf workers scripts search --name …`).
   - [x] `SITE_URL` was set without a scheme; `astro.config.mjs` now adds `https://` when missing.
   - [x] Preview builds disabled (`cf builds workers edit <tag> --previews-enabled=false`); we deploy from `master` only.
   - [x] First deploy succeeded (build `40b343fc`). Live page pixel-identical to the original (with the OTA wording).
     The live `/tina-island/cv` renders from Tina Cloud.
   - [x] `admin/bridge.js` was missing from the deploy: Tina's integration writes it into Astro's client output after
     the build, but `@astrojs/cloudflare` 15 deploys from `.cloudflare/output`. `scripts/stage-tina-bridge.mjs` now
     copies it into `public/admin/` before `astro build`.
   - [x] Live `/admin` checked by Nayaab: sign in, edit, save, rebuild all work.
   - [x] `nayaabkhan.github.io` redirects to the new URL (keeps path and `#section`): `github-pages/` deployed by
     `.github/workflows/github-pages-redirect.yml`.
   Then point `nayaabkhan.github.io` to the new URL.
   *Done when:* editing on the deployed `/admin` creates a commit and the live site updates.
4. **Automatic "Last updated".** Format the date of the last commit to `content/` as "Month YYYY".
   *Done when:* a content commit changes the footer on the next deploy.
   - [x] `astro.config.mjs` reads `git log -1 --format=%cI -- content/cv.json` (in Node; pages prerender in workerd,
     which can't run git) and passes it as `__CONTENT_UPDATED__`. Falls back to the build date without git.
   - [x] Shallow CI clones: a depth-1 clone wrongly reports HEAD's date for every file, so the config runs
     `git fetch --unshallow` first. Tested on a depth-1 clone.
   - [x] Footer renders `Last updated <time datetime="YYYY-MM-DD">Month YYYY</time>`, in India time.

## Things you need to do (cannot be automated)

- [x] Create a Tina Cloud project linked to this repo; share the client ID.
- [x] Switch GitHub Pages' source to "GitHub Actions".
- [x] Connect the repo with Workers Builds.
- [x] Add the Tina read-only token as the Cloudflare secret `TINA_TOKEN`.
- [x] URL: `nayaabkhan-github-io.innovace-studio.workers.dev`.
- [x] Add that URL to the Tina Cloud project's site URLs.

## Existing bugs (fixed 2026-12-31, before slice 1)

- [x] Mobile nav links all pointed to `#background`. They now point to each section ("Background" renamed to "About").
- [x] Stray `</>` after the TCS period's `<time>` is now `</span>`.
- [x] The "taste" popover pointed at a definition that never existed. It's now plain text.
- [ ] "Download PDF" button does nothing (roadmap item 5; deliberately left in place).

## Open questions

None. Phone number stays on the public site (decided 2026-12-31).
