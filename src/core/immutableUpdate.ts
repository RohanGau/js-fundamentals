/**
 * IMMUTABLE UPDATE (immutability-helper style)
 *
 * Problem: `update(data, command)` returns a NEW structure with the change applied and never
 * mutates `data`. Commands: `$set`, `$push`, `$merge`, `$apply`, or a nested map of key -> command.
 *
 * Invariant: untouched branches are shared by reference (structural sharing); only the path
 * to a change is copied.
 *
 * Original bug fixed: `'$push' in command` etc. accepted arrays/primitives as the command and
 * `key in command` also matched inherited keys; here commands are checked with own-property
 * semantics and a nested update on a missing node throws a descriptive error.
 */

export type Command =
  | { $set: unknown }
  | { $push: unknown[] }
  | { $merge: Record<string, unknown> }
  | { $apply: (current: any) => unknown }
  | { [key: string]: Command };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

export function update<T = any>(data: T, command: Command): any {
  if (!isObject(command)) throw new TypeError('command must be an object');
  const cmd = command as Record<string, any>;

  if (has(cmd, '$set')) return cmd.$set;
  if (has(cmd, '$apply')) return cmd.$apply(data);
  if (has(cmd, '$push')) {
    if (!Array.isArray(data)) throw new TypeError('$push expects an array target');
    return [...data, ...cmd.$push];
  }
  if (has(cmd, '$merge')) {
    if (!isObject(data) || Array.isArray(data))
      throw new TypeError('$merge expects an object target');
    return { ...data, ...cmd.$merge };
  }

  if (!isObject(data)) throw new TypeError('nested update expects an object or array target');
  const next: any = Array.isArray(data) ? [...data] : { ...data };
  for (const key of Object.keys(cmd)) {
    next[key] = update(next[key], cmd[key]);
  }
  return next;
}

export default update;
