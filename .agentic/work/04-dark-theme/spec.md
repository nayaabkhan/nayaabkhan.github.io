# 04: Dark theme readability

Some elements were unreadable with `prefers-color-scheme: dark`, because their colours were mixed with
hard-coded `white` or `black` instead of following the theme.

## Tasks

- [x] "Download PDF" button (`.button`): the text colour was mixed toward `black`, giving dark text on a dark
      background. It is now mixed toward `light-dark(black, white)`, at rest and on hover.
- [x] Highlight cards: the background was 70% `white`, making a light grey card with light text. Dark mode now uses
      `--color-surface`.
- [x] Highlight card quotes: the border was mixed with `white`. Dark mode now mixes it with `--color-parchment`.
- [x] Checked the rest of the page in dark mode at 1280px, 800px and 390px. Nothing else needed fixing.

## Verification

Light mode screenshots at 1280px, 800px and 390px match the previous build byte for byte.
