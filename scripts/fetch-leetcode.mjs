// Fetch my LeetCode stats → src/data/leetcode.json
//
// LeetCode has no official API, so this uses the same public GraphQL endpoint
// the LeetCode website uses. It runs server-side in GitHub Actions, never in
// the visitor's browser. If the request fails or the format has changed, the
// old JSON is kept and the script exits cleanly, so the build never breaks.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { load, save, addSolve, malaysiaDate } from './activity.mjs';

const OUT = 'src/data/leetcode.json';
const URL = 'https://leetcode.com/graphql';

async function gql(query, variables) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0 (portfolio-stats)' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`LeetCode answered HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(`LeetCode error: ${JSON.stringify(json.errors).slice(0, 300)}`);
  return json.data;
}

/**
 * Current streak: how many days in a row (ending today or yesterday, in UTC)
 * have at least one submission. `calendar` maps unix-seconds → count,
 * exactly as LeetCode returns it.
 */
export function currentStreak(calendar, today = new Date()) {
  const active = new Set(
    Object.entries(calendar)
      .filter(([, n]) => n > 0)
      .map(([ts]) => new Date(Number(ts) * 1000).toISOString().slice(0, 10)),
  );
  const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const key = () => day.toISOString().slice(0, 10);
  // Today might not be done yet, so a streak can also end yesterday.
  if (!active.has(key())) day.setUTCDate(day.getUTCDate() - 1);
  let streak = 0;
  while (active.has(key())) {
    streak++;
    day.setUTCDate(day.getUTCDate() - 1);
  }
  return streak;
}

async function main() {
  const profile = JSON.parse(fs.readFileSync('src/data/profile.json', 'utf8'));
  const username = profile.leetcode;
  if (!username || username.startsWith('[')) throw new Error('No LeetCode username in profile.json');

  // 1. Solved counts, the submission calendar and recent accepted problems.
  const stats = await gql(
    `query($username: String!) {
      matchedUser(username: $username) {
        submitStatsGlobal { acSubmissionNum { difficulty count } }
        userCalendar { submissionCalendar }
      }
      recentAcSubmissionList(username: $username, limit: 20) { title titleSlug timestamp }
    }`,
    { username },
  );
  const activity = load();
  const user = stats.matchedUser;
  if (!user) throw new Error(`LeetCode user "${username}" not found`);

  // 2. Clean: turn LeetCode's lists into simple { All, Easy, Medium, Hard } objects.
  const byDifficulty = (list) => Object.fromEntries(list.map((x) => [x.difficulty, x.count]));
  const solved = byDifficulty(user.submitStatsGlobal.acSubmissionNum);
  const calendar = JSON.parse(user.userCalendar.submissionCalendar || '{}');
  if (typeof solved.All !== 'number') throw new Error('Solved counts missing, the format may have changed');

  // 3. Recent problems don't include difficulty, so ask once per unique problem
  //    (remembering answers, so a problem solved twice is only looked up once).
  const difficulty = new Map(Object.values(activity.leetcode).flat().map((p) => [p.slug, p.difficulty]));
  const recent = [];
  let added = 0;
  for (const s of stats.recentAcSubmissionList ?? []) {
    if (!difficulty.has(s.titleSlug)) {
      const q = await gql(`query($slug: String!) { question(titleSlug: $slug) { difficulty } }`, { slug: s.titleSlug });
      difficulty.set(s.titleSlug, q.question?.difficulty ?? 'Unknown');
    }
    const problem = { title: s.title, slug: s.titleSlug, difficulty: difficulty.get(s.titleSlug) };
    const date = malaysiaDate(new Date(Number(s.timestamp) * 1000));
    if (addSolve(activity, date, problem)) added++;
    if (recent.length < 4 && !recent.some((r) => r.slug === problem.slug)) recent.push({ ...problem, date });
  }

  const data = {
    sample: false,
    fetchedAt: new Date().toISOString(),
    username,
    solved: { total: solved.All, easy: solved.Easy, medium: solved.Medium, hard: solved.Hard },
    streak: currentStreak(calendar),
    recent,
  };
  fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');
  save(activity);
  console.log(`LeetCode: ${data.solved.total} solved, ${data.streak}-day streak saved to ${OUT}; ${added} new problems added to the daily log`);
}

// Only run when called directly (`node scripts/fetch-leetcode.mjs`), not when the test imports it.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.warn(`::warning::LeetCode fetch failed, keeping the previous ${OUT}. Reason: ${err.message}`);
  });
}
