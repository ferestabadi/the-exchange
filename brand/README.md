# The Exchange · Logo

See `logo-sheet.png` for every version and how to use it.

| Need | File |
|---|---|
| Slides, posters, documents | `logo/png/exchange-horizontal-ink-2000.png` |
| Dark background or photo | `logo/png/…-ivory-…png` |
| Print shop, designer, Canva, Figma | `logo/*.svg` or `logo/pdf/*.pdf` (vector, scales to any size) |
| Website favicon | `logo/exchange-favicon.svg`, `logo/png/exchange-favicon-32.png` |
| Profile picture | `logo/png/exchange-mark-ink-1024.png` |

All PNGs have transparent backgrounds. The SVG and PDF files are pure shapes, so no font needs to be installed.

To change the logo, ask Claude to edit `build_logo.py`, then run:

    python3 brand/build_logo.py && node brand/export.js
