// Turns learning-log.md into a list of entries, newest first.
//
// Each entry looks like:
//   ## 2026-12-02 · AI
//   **LoRA trains small adapters**
//   LoRA only trains small adapter layers, so fine-tuning fits on a free GPU.

export const TAGS = ['AI', 'LeetCode', 'Project'];

export function parseLog(markdown) {
  const text = markdown.replace(/<!--[\s\S]*?-->/g, ''); // ignore the how-to comment
  const entries = [];
  // Split at every "## " heading; the first chunk is the file title, skip it.
  for (const block of text.split(/^## /m).slice(1)) {
    const [heading, ...rest] = block.split('\n');
    const head = heading.match(/^(\d{4}-\d{2}-\d{2})\s*[·\-|]\s*(\w+)/);
    if (!head) continue; // not an entry heading
    const [, date, tag] = head;
    if (!TAGS.includes(tag)) throw new Error(`learning-log.md: unknown tag "${tag}" on ${date}. Use ${TAGS.join(', ')}.`);

    const body = rest.join('\n').trim();
    const title = body.match(/^\*\*(.+?)\*\*/)?.[1] ?? '';
    const note = body.replace(/^\*\*.+?\*\*/, '').trim().replace(/\s*\n\s*/g, ' ');
    entries.push({ date, tag, title, note });
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * Turns src/data/activity.json (filled in daily by the fetch scripts) into
 * extra Daily notes entries: one per commit to my AI engineering journey repo,
 * one per day for LeetCode, and one per day for my other GitHub commits.
 */
export function activityEntries(activity, journeyRepo = '') {
  const entries = [];
  for (const [date, commits] of Object.entries(activity.journey ?? {})) {
    for (const c of commits) entries.push({ date, tag: 'AI', title: c.message, note: c.note, auto: true });
  }
  for (const [date, problems] of Object.entries(activity.leetcode ?? {})) {
    entries.push({
      date,
      tag: 'LeetCode',
      title: `Solved ${plural(problems.length, 'problem')}`,
      note: problems.map((p) => `${p.title} (${p.difficulty})`).join(', '),
      auto: true,
    });
  }
  for (const [date, allRepos] of Object.entries(activity.github ?? {})) {
    // The journey repo already has its own AI entries above, so don't count it twice.
    const repos = Object.fromEntries(Object.entries(allRepos).filter(([repo]) => repo !== journeyRepo));
    const total = Object.values(repos).reduce((a, b) => a + b, 0);
    if (total === 0) continue;
    entries.push({
      date,
      tag: 'Project',
      title: `Pushed ${plural(total, 'commit')}`,
      note: Object.entries(repos).map(([repo, n]) => `${repo} (${n})`).join(', '),
      auto: true,
    });
  }
  return entries;
}
