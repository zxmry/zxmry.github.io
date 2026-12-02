// Quick checks for the two bits of logic that are easy to get wrong.
// Run with: npm test
import assert from 'node:assert/strict';
import { parseLog } from '../src/lib/learning-log.mjs';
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

console.log('All checks passed.');
