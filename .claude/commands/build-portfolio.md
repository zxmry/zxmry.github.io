---
description: Build Zamri's Edinburgh-themed AI Engineering portfolio website from the design reference, with auto-updating GitHub and LeetCode stats
argument-hint: "[optional: which stage to start from, e.g. 'stage 3']"
---

# Build my portfolio website

You are building my personal portfolio website (I'm Zamri, a final-year Computer Science student at IIUM, targeting AI Engineering / Data Analytics internships). The design is already finished. Your job is to turn it into a real, fast, deployable website that matches it closely, and to set up the daily data pipeline for my Learning log.

If I passed an argument ($ARGUMENTS), start from that stage. Otherwise start from Stage 0.

## How to work with me

- Explain what you're doing in simple, everyday wording, like a university student explaining to a lecturer. No fancy vocabulary. The technical work can be advanced; the explanations should be easy.
- Work in the stages below. At the end of each stage, give me a short summary (what you built, how to check it, anything I need to do) and wait for my "ok" before the next stage.
- **Never invent facts, numbers or stats about me or my projects.** Anything you don't know stays as a visible `[ placeholder ]` and gets listed in `TODO.md`.
- Keep the code simple and readable. I need to explain it in interviews.
- Use git. Commit at the end of each stage with a clear message.

## The design reference (read this first)

Everything is in `design-reference/`:

- `pages/*.dc.html`: the 7 finished page designs: `Main` (home), `Case-BI`, `Case-Churn`, `Case-GreenPath`, `About`, `Contact`, `Activity` (Learning log). They use a template format (`{{ holes }}`, `<sc-for>`, `<sc-if>`, `<x-dc>`, a `DCLogic` script class). **Do not copy that format.** Read them as the visual and content spec: layout, spacing, colours, fonts, copy, section order, and links. Rebuild them as normal components.
  - In those files, `/_blob/<id>` image URLs map to the photos in `images/` (match them by the alt text and caption).
  - The side buildings and footer skyline are inline SVG in the pages. Clean standalone copies are in `svg/`.
- `images/`: my 5 Edinburgh photos (`castle-golden-hour.jpg` = Home banner; `arthurs-seat-view.jpg` = About postcard; `castle-aerial.jpg`, `scott-monument.jpg`, `calton-hill.jpg` = About "Places I want to see" polaroids).
- `svg/`: `side-tenement.svg`, `side-gothic-spire.svg`, `side-castle-turret.svg`, `footer-night-skyline.svg`.

### Design tokens (must match)

| Token | Value | Use |
|---|---|---|
| Background | `#EFE6D6` (pale sandstone) | page background |
| Text | `#2A2622` (soot stone) | body + headings |
| Muted text | `#45433F`, `#5C5A55`, `#5F5A52` | paragraphs, captions |
| Accent | `#2B3A55` (slate navy) | buttons, links, contact box |
| Moss | `#4F6B3A` | small Cinzel labels |
| Heather | `#6E4A6E` | handwritten notes, "what went wrong" |
| Gold | `#D9B26A` / `#E0B566` / `#E2C27A` | **only on dark navy backgrounds** |
| Borders | `#D6C9B2` | dividers, card borders |
| Footer | `#1E2A3A` | night skyline footer |

Fonts (Google Fonts):
- **UnifrakturMaguntia**: the "Zamri" logo in the nav ONLY.
- **Cormorant Garamond** 600: headings.
- **Cinzel** 500/600: small labels (e.g. "RIGHT NOW", "01 · LLM APP", "CASE STUDY · MLOPS").
- **Inter** 400/500/600: body text.
- **Caveat** 500: handwritten notes/captions.

Signature elements to keep:
- Tartan stripe (10px) at the very top of every page.
- Side buildings in the left/right margins (tenement + Gothic spire at top; castle turret + flipped smaller tenement lower down). Decorative: `aria-hidden`, no pointer events, **hidden below 1400px width**, never overlapping content.
- Night skyline footer on every page with "made in Malaysia, dreaming of Edinburgh".
- Slightly rotated photo, postcard and polaroids with Caveat captions.
- No emoji, no gradient washes, no glowing "AI" visuals. It should feel human and warm.

## Tech choices

- **Astro** (latest stable), static output, plain CSS (CSS variables for the tokens). No heavy UI framework.
- One shared `Layout` (head, fonts, tartan, nav, side buildings, footer) and small components (`ProjectCard`, `CaseStudy` layout, `Polaroid`, `StatCard`, `Heatmap`, etc.).
- Case studies as Markdown/MDX content so I can edit text without touching code.
- Deploy to **GitHub Pages** with GitHub Actions (free).
- Optimise images (Astro `<Image>`), add good `alt` text, meta tags and an Open Graph image.

## All my details in ONE file

Create `src/data/profile.json`. Every link and personal detail on the site reads from it, so I only edit one place:

```json
{
  "name": "Zamri",
  "email": "[ your email ]",
  "linkedin": "[ LinkedIn URL ]",
  "github": "https://github.com/zxmry",
  "leetcode": "[ LeetCode username ]",
  "resume": "/resume.pdf",
  "city": "[ your city ]",
  "projects": {
    "bi":        { "repo": "[ GitHub URL ]", "demo": "" },
    "churn":     { "repo": "https://github.com/zxmry/Churn-MlOps-project", "demo": "" },
    "greenpath": { "repo": "[ GitHub URL ]", "demo": "" }
  },
  "photoCredits": { "castle-golden-hour": "[ credit ]", "arthurs-seat-view": "[ credit ]", "castle-aerial": "[ credit ]", "scott-monument": "[ credit ]", "calton-hill": "[ credit ]" }
}
```

Rules:
- An empty `demo` → **hide** the Demo link (no dead links).
- A value still in `[ brackets ]` → show it as a visible placeholder in dev, and list it in `TODO.md`.
- All external links open in a new tab with `rel="noopener noreferrer"`.
- All internal links (menu, "Read the story →", "Next →", "More about me →", "See my learning log →") must work.

## Learning log data pipeline (the important engineering part)

The Learning log page reads from JSON files in `src/data/`. A GitHub Action refreshes them daily, so the site updates itself.

1. `scripts/fetch-github.mjs` → `src/data/github.json`
   - Use the GitHub GraphQL API `user(login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } }` for the last 365 days.
   - Token comes from the Actions secret `STATS_TOKEN` (a fine-grained personal access token, public read only). **Never put a token in the website code or commit it.**
2. `scripts/fetch-leetcode.mjs` → `src/data/leetcode.json`
   - LeetCode has no official API. Use the public GraphQL endpoint `https://leetcode.com/graphql` (server-side in the Action, not from the browser): solved counts by difficulty (`matchedUser.submitStatsGlobal.acSubmissionNum`), recent accepted submissions (`recentAcSubmissionList`), and the submission calendar / streak (`userCalendar`).
   - If the request fails or the format changed, **keep the previous JSON** and exit without breaking the build. Log a clear warning.
3. `learning-log.md` (in the repo root) → my daily notes. Format I'll append to each day:
   ```md
   ## 2026-12-02 · AI
   **LoRA trains small adapters**
   LoRA only trains small adapter layers, so fine-tuning fits on a free GPU.
   ```
   Tags: `AI`, `LeetCode`, `Project`. Parse it at build time (newest first). The filter buttons (All / AI / LeetCode / Project) must work, with a tiny bit of client-side JS.
4. `.github/workflows/update-stats.yml`: runs daily at 00:00 UTC (8am Malaysia time) + manual `workflow_dispatch`. Runs both fetch scripts, commits the JSON only if it changed, which triggers the deploy workflow.
5. `.github/workflows/deploy.yml`: build and deploy to GitHub Pages on every push to `main`.
6. Page numbers: "LeetCode problems solved", "current streak", "GitHub contributions this year", "days logged" all come from this data. **No hard-coded numbers.** The heatmap uses the heather/navy colour scale from the design.
7. Write `docs/how-the-stats-work.md`: a simple explanation of the pipeline (fetch → clean → save → build → deploy) that I can use in interviews.

## Contact form

The site is static, so the form can't send email by itself. If `profile.json` has a `formspreeId`, post to Formspree (free tier). Otherwise make the button open my email app (`mailto:` with name and message filled in). Real `<label>`s, keyboard accessible.

## Stages

**Stage 0: Look and plan.** Read every file in `design-reference/`. Give me a short plan: the folder structure, the list of components, and anything in the design that is unclear. Wait for my ok.

**Stage 1: Setup.** Create the Astro project, the design tokens, fonts, `Layout` (tartan, nav with blackletter logo, side buildings, night footer), and `profile.json`. Show me Home with just the layout running locally.

**Stage 2: Pages.** Build Home, About, Contact, and the three case studies, matching the design. Responsive: check 375px (phone), 768px, 1280px and 1440px. Side buildings appear only at ≥1400px.

**Stage 3: My real content.** Ask me for the paths to my project folders (AI BI Assistant, churn MLOps, GreenPath FYP). Read the code and READMEs and draft each case study in **my voice** (simple, honest, first person): problem, how it works, decisions, what went wrong, results, what I'd do next. Only use facts and metrics you can find in the code, results files or that I tell you. Mark anything you're unsure about with `[ check: … ]` and list it in `TODO.md`.

**Stage 4: Learning log pipeline.** Build the scripts, the JSON data files (with safe sample data clearly marked `"sample": true` until the first real fetch), the Learning log page, and the two workflows. Show me how to create `STATS_TOKEN` step by step.

**Stage 5: Polish and deploy.** Accessibility (contrast 4.5:1, alt text, focus states, keyboard nav), SEO/meta, Lighthouse check (aim 90+ on all four), favicon (a small "Z" in the blackletter font). Deploy to GitHub Pages and give me the live link. Finish `TODO.md` and a short `README.md` explaining the project.

## Done means

- Every page from the design exists and looks like it.
- Every link goes somewhere real, or is hidden if empty.
- The Learning log updates itself daily without me touching code. My only daily job is one entry in `learning-log.md`.
- No invented numbers, and no secrets in the repo.
- I can explain how it all works in simple words.
