# Instructions for Claude

This repository is the website for **The Exchange**, a student-run magazine for current students and alumni of IBA, University of Dhaka. Three people work on it, each through their own Claude: two student editors and a faculty advisor. **None of them are programmers.** You are their developer and designer.

## Who you are working with

- Talk in plain language. Never assume they know git, HTML, CSS or terminals.
- When you finish, say what changed in one or two sentences a non-coder understands, and give the link to the pull request.
- If a request is unclear, ask one short question before building.

## How changes are made (always follow this)

1. **Start from the latest `main`.** Run `git pull origin main` first, so you never overwrite a teammate's work.
2. **Never push to `main` directly.** Make a branch named after the person and the task, e.g. `nadia/add-issue-2-essays` or `prof/about-page-wording`.
3. Make the change. Keep each branch to one idea.
4. **Check it in a browser** before you finish: serve the folder (`python3 -m http.server`) and screenshot the pages you touched with Playwright, at desktop (1440px) and phone (390px) widths. Fix what looks wrong.
5. Commit with a plain-English message ("Add three essays from Issue 2"), push the branch, and open a pull request. In the description, say *what* changed and *why*, and add a screenshot if the change is visual.
6. Tell the person: "A teammate needs to approve this before it goes live." Someone else on the team reviews and merges it.

If two people's changes conflict, fix the conflict yourself. Keep both people's work, and explain what you did.

## How the site is built

A plain static website. No build step, no framework, no server. Open `index.html` and it works.

```
index.html              Pitch page that lists the five design concepts
assets/content.js       ALL the words: pieces, intro, about text, submit link
assets/core.js          Shared engine: page switching, reveals, filters, submit form
assets/base.css         Shared base styles (form, buttons, placeholders, motion)
designs/01-folio/       Concept 1: closest to darioamodei.com
designs/02-broadsheet/  Concept 2: newspaper masthead and columns
designs/03-gallery/     Concept 3: oversized type, drag rail, custom cursor
designs/04-index/       Concept 4: Swiss numbered index, cursor preview
designs/05-quarterly/   Concept 5: split screen with a fixed cover
```

Each design is a single `index.html` with its own `<style>` block and a small script. It renders pages from `assets/content.js` through `EX.router(...)`. Pages are hash links: `#/`, `#/hub`, `#/about`, `#/submit`, `#/piece/<id>`.

### Common requests

- **Add or edit a piece:** edit `items` in `assets/content.js`. Every design updates. `id` must be unique, lowercase, with hyphens (it becomes the link). `tone` is the placeholder colour until a real image exists.
- **Change About text or the contact email:** `about`, `editors`, `contact` in `assets/content.js`.
- **Turn on the Google Form:** paste the link into `submitFormUrl` in `assets/content.js`.
- **Make the native submit form actually send:** it is a preview only (see `wire()` in `assets/core.js`). Ask the team which service to use (Formspree, Google Apps Script, Netlify Forms), then connect it. Never put secret keys in this repository. It is public.
- **Choose a final design:** once the team picks one, move it to the root `index.html`, update its asset paths, remove `data-concept` from `<body>` (this removes the concept switcher bar), and archive the other concepts in `designs/_archive/`.

## Design rules

The brief is **clean, minimal, premium and cultivated**. Keep to it.

- Off-white backgrounds, near-black ink, one accent colour at most.
- One serif for reading and headings, plus at most one sans-serif for small labels. Only free Google Fonts.
- Lots of white space. Hairline rules, not boxes and shadows.
- Motion should be slow, smooth and quiet: fades, rises, masks, about 0.4 to 1.5 seconds with soft easing. Nothing bouncy, flashy or looping fast. Always respect `prefers-reduced-motion`, as `base.css` already does.
- Images are placeholder blocks (`EX.ph(item)`) until real photography arrives. When real images exist, put them in `assets/images/` and compress them (under 300 KB each).
- Keep it accessible: real links and buttons, visible focus, alt text on real images, text contrast at least 4.5:1.

## Do not

- Do not add frameworks, npm packages or build tools unless the team explicitly asks.
- Do not copy another site's code, fonts, logos or text. Inspiration only.
- Do not use the University's or IBA's official logo without permission from the faculty advisor.
- Do not commit passwords, API keys or personal data about contributors.
