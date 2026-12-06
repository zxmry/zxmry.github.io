// A growing history of what I did each day, saved in src/data/activity.json:
//   leetcode: { "2026-12-05": [{ title, slug, difficulty }] }
//   github:   { "2026-12-05": { "repo-name": 3 } }   (commits per repo)
// LeetCode only remembers my last 20 accepted problems, so the daily job
// adds new ones here instead of replacing the list. Nothing is ever deleted.
import fs from 'node:fs';

export const FILE = 'src/data/activity.json';

export const load = () =>
  fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { leetcode: {}, github: {} };

export const save = (activity) => fs.writeFileSync(FILE, JSON.stringify(activity, null, 2) + '\n');

/** The calendar date in Malaysia for a moment in time. */
export const malaysiaDate = (date) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });

/** Add a solved problem to its day, unless it's already there. Returns true if it was new. */
export function addSolve(activity, date, problem) {
  const day = (activity.leetcode[date] ??= []);
  if (day.some((p) => p.slug === problem.slug)) return false;
  day.push(problem);
  return true;
}

/** Record how many commits I pushed to a repo on a day (GitHub's count is final, so overwrite). */
export function addCommits(activity, date, repo, count) {
  (activity.github[date] ??= {})[repo] = count;
}
