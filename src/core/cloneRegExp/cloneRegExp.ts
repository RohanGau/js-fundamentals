/**
 * CLONE A REGEXP (optionally adding flags)
 *
 * Problem: copy a RegExp so the copy does not share `lastIndex` state with the original, and
 * optionally add extra flags (e.g. make a `g` version of a one-shot regex).
 *
 * Invariant: the clone has the same `source`, the union of both flag sets (each flag once, in
 * canonical order), and `lastIndex` 0; the original is untouched.
 *
 * Why it matters: `g` and `y` regexes are stateful (`lastIndex`), so sharing one instance across
 * calls to `test`/`exec` gives alternating true/false results.
 *
 * Original issue fixed: flags were merged via `new Set(string)` and joined in insertion order;
 * here they are normalised to the canonical `dgimsuvy` order, and invalid combinations throw
 * the native SyntaxError instead of failing silently.
 */

const CANONICAL = 'dgimsuvy';

export function cloneRegExp(re: RegExp, extraFlags = ''): RegExp {
  const set = new Set(re.flags + extraFlags);
  const flags = [...CANONICAL].filter((f) => set.has(f)).join('');
  for (const f of set) if (!CANONICAL.includes(f)) throw new SyntaxError(`Invalid flag "${f}"`);
  return new RegExp(re.source, flags);
}

export default cloneRegExp;
