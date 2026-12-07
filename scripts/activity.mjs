// A growing history of what I did each day, saved in src/data/activity.json:
//   leetcode: { "2026-12-05": [{ title, slug, difficulty }] }
//   github:   { "2026-12-05": { "repo-name": 3 } }   (commits per repo)
//   journey:  { "2026-12-07": [{ sha, message, note }] } (ai-engineering-journey commits)
// LeetCode only remembers my last 20 accepted problems, so the daily job
// adds new ones here instead of replacing the list. Nothing is ever deleted.
import fs from 'node:fs';

export const FILE = 'src/data/activity.json';

export function load() {
  const a = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
  return { leetcode: {}, github: {}, journey: {}, ...a };
}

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

/** Add a commit from my AI engineering journey repo to its day, unless it's already there. */
export function addJourneyCommit(activity, date, commit) {
  const day = (activity.journey[date] ??= []);
  if (day.some((c) => c.sha === commit.sha)) return false;
  day.push(commit);
  return true;
}
