# Ziyor · AI Engineering portfolio

Live at **https://zxmry.github.io**

My personal portfolio: three project case studies, an About page, a contact form, and a Learning log that updates itself every day with my GitHub and LeetCode activity. The look is inspired by Edinburgh: sandstone, slate navy, a tartan stripe and the city skyline.

## How it's built

- **Astro**, static output, plain CSS. No UI framework; the only browser JavaScript is the contact form and the Learning log filter buttons.
- **GitHub Pages**, deployed by GitHub Actions on every push.
- **A daily stats pipeline**: fetch → clean → save → build → deploy. See [docs/how-the-stats-work.md](docs/how-the-stats-work.md).

## Where to edit things

| What | File |
|---|---|
| My email, links, LeetCode username, journey repo, photo credits | `src/data/profile.json` |
| Case study text | `src/content/case-studies/*.md` |
| Daily notes | `learning-log.md` |
| Colours and fonts | `src/styles/global.css` |
| Resume | `public/resume.pdf` |

Anything still written as `[ … ]` shows on the site as a grey placeholder tag. The list of what's left is in [TODO.md](TODO.md).

## Adding a daily note

Add a few lines to `learning-log.md` and push:

```md
## 2026-12-03 · LeetCode
**Two Sum**
First tried brute force, then saw a hash map makes it O(n).
```

Tags: `AI`, `LeetCode` or `Project`.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4321
npm test         # checks the notes parser and streak calculation
npm run build    # builds the site into dist/
```

## Project layout

```
src/pages/          one file per page (work/[slug].astro builds all three case studies)
src/layouts/        the shared frame: tartan, nav, side buildings, skyline footer
src/components/     small pieces: ProjectCard, Polaroid, Heatmap, ExtLink, ...
src/data/           profile.json + github.json / leetcode.json (written by the daily job)
scripts/            fetch-github.mjs, fetch-leetcode.mjs, test.mjs
.github/workflows/  update-stats.yml (daily) and deploy.yml (GitHub Pages)
design-reference/   the original page designs, photos and SVG drawings
```

## Secrets

The GitHub stats need a fine-grained token with public read-only access, stored as the Actions secret `STATS_TOKEN`. It is never in the code or on the site.

## Credits

Edinburgh photos: see `photoCredits` in `src/data/profile.json`. Fonts from Google Fonts: UnifrakturMaguntia, Cormorant Garamond, Cinzel, Inter and Caveat.
