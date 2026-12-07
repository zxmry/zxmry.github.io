// Quick checks for the bits of logic that are easy to get wrong.
// Run with: npm test
import assert from 'node:assert/strict';
import { parseLog, activityEntries } from '../src/lib/learning-log.mjs';
import { addSolve, addCommits, addJourneyCommit, malaysiaDate } from './activity.mjs';
import { parseProgress, whatItShows } from './fetch-journey.mjs';
import { currentStreak } from './fetch-leetcode.mjs';

// --- learning-log parser ---
const log = parseLog(`# Learning log
<!--
## 2026-01-01 · AI
**Example inside a comment, must be ignored**
-->
## 2026-12-01 · LeetCode
**Two Sum**
Hash map makes it O(n).

## 2026-12-02 · AI
**LoRA trains small adapters**
LoRA only trains small adapter layers,
so fine-tuning fits on a free GPU.
`);
assert.equal(log.length, 2);
assert.equal(log[0].date, '2026-12-02', 'newest first');
assert.deepEqual(log[0], {
  date: '2026-12-02',
  tag: 'AI',
  title: 'LoRA trains small adapters',
  note: 'LoRA only trains small adapter layers, so fine-tuning fits on a free GPU.',
});
assert.throws(() => parseLog('## 2026-12-02 · Cooking\n**x**'), /unknown tag/);

// --- LeetCode streak ---
const ts = (d) => String(Date.parse(`${d}T05:00:00Z`) / 1000);
const today = new Date('2026-12-02T12:00:00Z');
const cal = { [ts('2026-11-29')]: 2, [ts('2026-11-30')]: 1, [ts('2026-12-01')]: 3 };
assert.equal(currentStreak(cal, today), 3, 'streak can end yesterday');
assert.equal(currentStreak({ ...cal, [ts('2026-12-02')]: 1 }, today), 4, 'today counts');
assert.equal(currentStreak({ [ts('2026-11-29')]: 1 }, today), 0, 'gap breaks the streak');
assert.equal(currentStreak({}, today), 0);

// --- daily activity history ---
const act = { leetcode: {}, github: {}, journey: {} };
assert.equal(addSolve(act, '2026-12-05', { title: 'Two Sum', slug: 'two-sum', difficulty: 'Easy' }), true);
assert.equal(addSolve(act, '2026-12-05', { title: 'Two Sum', slug: 'two-sum', difficulty: 'Easy' }), false, 'no duplicates');
addCommits(act, '2026-12-05', 'repo-a', 2);
addCommits(act, '2026-12-05', 'repo-b', 1);
addCommits(act, '2026-12-05', 'repo-a', 3); // later count replaces the earlier one
const auto = activityEntries(act);
assert.deepEqual(auto.map((e) => e.title), ['Solved 1 problem', 'Pushed 4 commits']);
assert.equal(auto[1].note, 'repo-a (3), repo-b (1)');
assert.equal(malaysiaDate(new Date('2026-12-05T17:30:00Z')), '2026-12-06', '1:30am in KL is the next day');

// --- AI engineering journey ---
addCommits(act, '2026-12-07', 'ai-engineering-journey', 1);
assert.equal(addJourneyCommit(act, '2026-12-07', { sha: 'e19f09d', message: 'Add project 08: structured output', note: 'JSON' }), true);
assert.equal(addJourneyCommit(act, '2026-12-07', { sha: 'e19f09d', message: 'Add project 08: structured output', note: 'JSON' }), false, 'no duplicates');
const withJourney = activityEntries(act, 'ai-engineering-journey');
assert.ok(withJourney.some((e) => e.tag === 'AI' && e.title === 'Add project 08: structured output'));
assert.ok(!withJourney.some((e) => e.date === '2026-12-07' && e.tag === 'Project'), 'journey commits are not counted twice');

const rows = parseProgress(`| # | Project | What it shows | Status |
|---|---|---|---|
| 07 | [Prompting](07-prompting/) | Prompts, scored | ✅ Done |
| 08 | [Structured output](08-structured-output/) | JSON with retry | ✅ Done |
| 09 | RAG | Answers with sources | ⏳ Next |
| 10 | Evals | Golden set | ⬜ |`);
assert.equal(rows.filter((r) => r.done).at(-1).folder, '08-structured-output', 'latest finished project');
assert.equal(rows.find((r) => r.next).name, 'RAG');
assert.equal(rows.length, 4);
assert.equal(whatItShows('# 08\n\n## What this shows\nLine one\nline two.\n\n## Run\nx'), 'Line one line two.');

console.log('All checks passed.');
