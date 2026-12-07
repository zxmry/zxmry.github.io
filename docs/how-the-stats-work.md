# How the Learning log updates itself

The Learning log page shows my LeetCode numbers, my GitHub activity and my daily notes. I never type those numbers in. A small pipeline refreshes them every day:

**fetch → clean → save → build → deploy**

## 1. Fetch (every day at 8am Malaysia time)

A GitHub Actions workflow (`.github/workflows/update-stats.yml`) runs on a schedule. It runs two small Node scripts:

- `scripts/fetch-github.mjs` asks GitHub's GraphQL API for my contribution calendar over the last 365 days. GitHub needs a token for this. The token is stored as a repository **secret** called `STATS_TOKEN`, so it never appears in the code or on the website.
- `scripts/fetch-leetcode.mjs` asks LeetCode for my solved counts, my submission calendar and my recent accepted problems. LeetCode has no official API, so it uses the same public GraphQL endpoint the LeetCode website itself uses. This runs on GitHub's server, not in the visitor's browser.

- `scripts/fetch-journey.mjs` reads my **AI Engineering Journey** repo (one small project at a time). It finds the latest finished project from the progress table in the repo's README, takes the "What this shows" paragraph from that project's own README, and saves it to `src/data/journey.json`. Each commit to that repo also becomes an AI entry in the Daily notes, and "Add project 08: …" commits get that project's one-line description.

## 2. Clean

The raw answers are nested and noisy, so each script reshapes them into something simple:
- GitHub: a flat list of `{ date, count }` and a total.
- LeetCode: `{ total, easy, medium, hard }`, the 4 most recent problems with their difficulty (one extra request per problem, because the recent list doesn't include difficulty), and my **current streak**. I calculate the streak myself: count the days in a row with at least one submission, ending today or yesterday (so it doesn't drop to 0 just because today isn't finished yet).

## 3. Save

The cleaned data is written to `src/data/github.json` and `src/data/leetcode.json`.

The scripts also keep a **daily history** in `src/data/activity.json`: which LeetCode problems I solved on each day, and how many commits I pushed to each public repo on each day. LeetCode only remembers my last 20 accepted problems, so the script **adds** new ones to the history instead of replacing it, skipping any it already has. Nothing is ever deleted, so the history keeps growing. Dates use Malaysia time, so a problem solved at 1am counts for the right day. The workflow only makes a commit **if the files actually changed**.

**If something fails** (LeetCode changes its format, the network is down, the token expires), the script prints a warning and **keeps yesterday's file**. A broken fetch can never break the website, it just shows slightly older numbers. The page shows the date of the last successful update.

## 4. Build

Astro builds the site into plain HTML. At build time the Learning log page reads the two JSON files and also parses `learning-log.md`, my daily notes file, into a list of entries, adds one automatic entry per day from `activity.json` ("Solved 2 problems", "Pushed 5 commits"), and sorts everything newest first. Automatic entries are marked *auto* on the page. "Days logged" is the number of different dates in the list. The only JavaScript sent to the browser is a few lines for the All / AI / LeetCode / Project filter buttons.

## 5. Deploy

A second workflow (`.github/workflows/deploy.yml`) runs the tests, builds the site and publishes it to GitHub Pages. It runs on every push to `main` and after each daily stats update. (A commit made by one workflow doesn't start other workflows by itself, so the deploy listens for "Update stats finished" instead.)

## Why it's built this way

- **Static site, no server.** Fetching once a day at build time means visitors get plain fast HTML, and no API keys are ever exposed to the browser.
- **Fail safe.** Old data is better than a broken page.
- **One manual job.** My only daily task is adding a few lines to `learning-log.md`.

## Testing

`npm test` checks the two parts that are easy to get wrong: the notes parser and the streak calculation (for example, that a streak can end yesterday and that a gap resets it).
