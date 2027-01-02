# 05: Refactor the front end into components

Roadmap item 2. Status: **in progress (started 2027-01-02)**.

## Goal

Split the page markup into components. Each component owns its styling, and the CSS that repeats today is
removed along the way.

## How we work

- Nayaab picks each component to extract and says what to change. Claude makes that change, then waits for a review
  before doing anything more.
- Sometimes Nayaab makes a change directly, as an example. Later refactors follow that pattern.
- The page must not look different. Every step gets the pixel comparison against the previous build at 1280px, 800px
  and 390px (see Verification in the constitution).

## Tasks

- [x] `Section` (`src/components/layout/Section.astro`) replaces the `section-guttered` markup: the header, mobile
      nav, intro, every CV section and the footer. `as` picks the tag (`section`, `header`, `footer`), and other
      attributes (`id`, `class`) pass through. The `gutter-inline-start` and `gutter-inline-end` spans became
      `.section-guttered::before` and `::after`, which need the section to have exactly one child.
      Verified: screenshots at 1280, 800 and 390px, light and dark, are byte-identical. The print PDF has the same
      page count, and its first page is identical pixel for pixel.
- [x] `Section`'s styles moved from `styles.css` into its `<style>` block, in `@layer components` (print rules
      included). Verified: screenshots byte-identical, all four print pages identical pixel for pixel.
