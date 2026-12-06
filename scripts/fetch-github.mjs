// Fetch my GitHub contribution calendar (last 365 days) → src/data/github.json
//
// Runs in GitHub Actions every day. Needs the STATS_TOKEN secret (a fine-grained
// token with public read-only access). The token is never written to any file.
// If anything goes wrong, the old JSON is kept and the script exits cleanly,
// so a failed fetch can never break the website build.
import fs from 'node:fs';
import { load, save, addCommits, malaysiaDate } from './activity.mjs';

const OUT = 'src/data/github.json';
const profile = JSON.parse(fs.readFileSync('src/data/profile.json', 'utf8'));
const login = profile.github.replace(/\/$/, '').split('/').pop();

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 50) {
        repository { name isPrivate }
        contributions(first: 100) { nodes { occurredAt commitCount } }
      }
    }
  }
}`;

async function main() {
  const token = process.env.STATS_TOKEN;
  if (!token) throw new Error('STATS_TOKEN is not set');

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-stats' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  if (!res.ok) throw new Error(`GitHub answered HTTP ${res.status}`);
  const json = await res.json();
  const collection = json?.data?.user?.contributionsCollection;
  const calendar = collection?.contributionCalendar;
  if (!calendar) throw new Error(`Unexpected response: ${JSON.stringify(json).slice(0, 300)}`);

  // Clean: flatten weeks into one simple list of { date, count }.
  const days = calendar.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
  );

  const data = {
    sample: false,
    fetchedAt: new Date().toISOString(),
    login,
    total: calendar.totalContributions,
    days,
  };
  fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');

  // Commits per repo per day, for the Daily notes. Private repos stay private.
  const activity = load();
  for (const { repository, contributions } of collection.commitContributionsByRepository ?? []) {
    if (repository.isPrivate) continue;
    for (const c of contributions.nodes) addCommits(activity, malaysiaDate(new Date(c.occurredAt)), repository.name, c.commitCount);
  }
  save(activity);
  console.log(`GitHub: ${data.total} contributions over ${days.length} days saved to ${OUT}`);
}

main().catch((err) => {
  console.warn(`::warning::GitHub fetch failed, keeping the previous ${OUT}. Reason: ${err.message}`);
});
