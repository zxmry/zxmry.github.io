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
