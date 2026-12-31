# Background

This constitution file should be kept updated with any new decisions.

# Project

This project hold the CV of Nayaab Khan.

# Tech Stack

The page markup and plain CSS were hand-written; the design is heavily inspired from zed.dev.

Decided (2026-12-31, task 01-cms): Astro 7 (static output) with TinaCMS on Tina Cloud for visual editing, hosted on Cloudflare Workers (`@astrojs/cloudflare`, `cloudflare.config.ts`). GitHub Pages was dropped because Tina's Astro visual editor needs one on-demand route. All content lives in `content/cv.json`; the page renders from it, so content edits never touch markup.

# Roadmap

1. Make the CV editable using a Git-based, preferably visual, CMS like TinaCMS. If needed deploy it to Cloudflare for make the CMS editor work. **Done 2026-12-31** (see `.agentic/work/01-cms/spec.md`): live at https://nayaabkhan-github-io.innovace-studio.workers.dev, edited at `/admin`; nayaabkhan.github.io redirects there.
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
