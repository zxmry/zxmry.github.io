// Fetch my "AI Engineering Journey" repo → src/data/journey.json, and add its
// commits to the Daily notes history (src/data/activity.json).
//
// The repo's README has a progress table:
//   | 08 | [Structured output](08-structured-output/) | JSON extraction with ... | ✅ Done |
// The latest project is the last row marked ✅. Its own README gives the longer
// "What this shows" paragraph. If anything fails, the old files are kept.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { load, save, addJourneyCommit, malaysiaDate } from './activity.mjs';

const OUT = 'src/data/journey.json';

async function gh(path, raw = false) {
  const headers = { 'User-Agent': 'portfolio-stats', Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json' };
  if (process.env.STATS_TOKEN) headers.Authorization = `Bearer ${process.env.STATS_TOKEN}`;
  const res = await fetch(`https://api.github.com/${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub answered HTTP ${res.status} for ${path}`);
  return raw ? res.text() : res.json();
}

/** Read the progress table rows: { number, name, folder, shows, done, next }. */
export function parseProgress(readme) {
  const rows = [];
  for (const line of readme.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (!/^\d+$/.test(cells[1] ?? '')) continue; // only rows that start with a project number
    const link = cells[2].match(/\[(.+?)\]\((.+?)\/?\)/);
    rows.push({
      number: cells[1],
      name: link ? link[1] : cells[2],
      folder: link ? link[2].replace(/\/$/, '') : null,
      shows: cells[3],
      done: cells[4].includes('✅'),
      next: cells[4].includes('⏳'),
    });
  }
  return rows;
}

/** The first paragraph under "## What this shows", joined onto one line. */
export function whatItShows(readme) {
  const section = readme.split(/^## What this shows\s*$/m)[1] ?? '';
  return section.trim().split(/\n\s*\n|^## /m)[0].replace(/\s*\n\s*/g, ' ').trim();
}

async function main() {
  const profile = JSON.parse(fs.readFileSync('src/data/profile.json', 'utf8'));
  const repo = profile.journey.replace(/\.git$/, '').replace(/\/$/, '').split('/').slice(-2).join('/');

  const rows = parseProgress(await gh(`repos/${repo}/readme`, true));
  const done = rows.filter((r) => r.done);
  const latest = done.at(-1);
  if (!latest?.folder) throw new Error('No finished project found in the README progress table, the format may have changed');

  const [lastCommit] = await gh(`repos/${repo}/commits?path=${latest.folder}&per_page=1`);
  const data = {
    fetchedAt: new Date().toISOString(),
    repo,
    done: done.length,
    total: rows.length,
    latest: {
      number: latest.number,
      name: latest.name,
      shows: latest.shows,
      summary: whatItShows(await gh(`repos/${repo}/contents/${latest.folder}/README.md`, true)),
      url: `https://github.com/${repo}/tree/HEAD/${latest.folder}`,
      date: lastCommit ? malaysiaDate(new Date(lastCommit.commit.author.date)) : null,
    },
    next: rows.find((r) => r.next)?.name ?? null,
  };
  fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');

  // Daily notes: one line per commit. "Add project 08: ..." gets that project's short description.
  const activity = load();
  let added = 0;
  for (const c of await gh(`repos/${repo}/commits?per_page=30`)) {
    const message = c.commit.message.split('\n')[0];
    const number = message.match(/project (\d+)/i)?.[1];
    const note = rows.find((r) => r.number === number)?.shows ?? '';
    if (addJourneyCommit(activity, malaysiaDate(new Date(c.commit.author.date)), { sha: c.sha.slice(0, 7), message, note })) added++;
  }
  save(activity);
  console.log(`Journey: ${data.done}/${data.total} projects done, latest is ${latest.number} ${latest.name}; ${added} new commits added to the daily log`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.warn(`::warning::Journey fetch failed, keeping the previous ${OUT}. Reason: ${err.message}`);
  });
}
