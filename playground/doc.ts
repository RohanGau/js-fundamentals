/**
 * Extracts the Problem tab content from a module's own source.
 *
 * This repo keeps its study material in comments, in two distinct shapes:
 *
 *   - a LEADING doc block — either `/** … *\/` (deepClone, curry, throttle, the polyfills)
 *     or a run of `//` lines (classNames, generatorExamples)
 *   - a TRAILING run of `//` lines holding long-form markdown notes (deepClone ~198 lines,
 *     deepEqual ~160 lines, between them 36 headings and 56 code fences)
 *
 * Both are invisible today. Surfacing them costs nothing and is the single highest-value
 * thing the Problem tab can show.
 */

export interface ExtractedDoc {
  problem: string;
  notes: string;
  problemIsMarkdown: boolean;
  notesIsMarkdown: boolean;
}

// Heading, fence, bullet, ordered item or blockquote at line start.
const MARKDOWN = /^(?:#{1,6}\s|```|[*-]\s|\d+\.\s|>\s)/m;

const stripBlock = (block: string): string =>
  block
    .replace(/^\s*\/\*\*?/, '')
    .replace(/\*\/\s*$/, '')
    .split('\n')
    // Strip the ' * ' gutter but keep any deeper indentation — deepClone's leading block is
    // ASCII art with indented code samples, and collapsing that would destroy it.
    .map((l) => l.replace(/^\s*\* ?/, ''))
    .join('\n')
    .replace(/^\n+/, '')
    .trimEnd();

const stripLineRun = (lines: string[]): string =>
  lines
    .map((l) => l.replace(/^\s*\/\/ ?/, ''))
    .join('\n')
    .trim();

export function extractDoc(src: string): ExtractedDoc {
  const lines = src.split('\n');

  // ── leading block: /** … */  OR  a run of // lines ──────────────────────
  let i = 0;
  while (i < lines.length && lines[i].trim() === '') i++;

  let problem = '';
  if (lines[i]?.trimStart().startsWith('/*')) {
    let j = i;
    while (j < lines.length && !lines[j].includes('*/')) j++;
    problem = stripBlock(lines.slice(i, j + 1).join('\n'));
  } else if (lines[i]?.trimStart().startsWith('//')) {
    let j = i;
    while (j < lines.length && (lines[j].trimStart().startsWith('//') || lines[j].trim() === ''))
      j++;
    problem = stripLineRun(lines.slice(i, j));
  }

  // ── trailing run of // lines ────────────────────────────────────────────
  let end = lines.length - 1;
  while (end >= 0 && lines[end].trim() === '') end--;
  let k = end;
  while (k >= 0 && (lines[k].trimStart().startsWith('//') || lines[k].trim() === '')) k--;

  // Require a decent run so a trailing `// eslint-disable` is not mistaken for study notes.
  const notes = end - k >= 5 ? stripLineRun(lines.slice(k + 1, end + 1)) : '';

  return {
    problem,
    notes,
    // Decided per-block, not globally. Verified against the three real cases in this repo:
    // deepClone's leading JSDoc has 0 markdown signals (it is ASCII art — a markdown renderer
    // would reflow its indented code samples into prose and ruin it), while deepClone's and
    // deepEqual's trailing notes have 75 and 60 and are authentic markdown.
    problemIsMarkdown: MARKDOWN.test(problem),
    notesIsMarkdown: MARKDOWN.test(notes),
  };
}
