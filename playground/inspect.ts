/**
 * Value renderer for the Output tab.
 *
 * Replaces JSON.stringify, which the old playground used and which is actively wrong for
 * this repo's subject matter: it drops Symbol keys, drops `undefined`, renders Map/Set as
 * `{}`, turns NaN/Infinity into null, throws on BigInt, and THROWS on circular references.
 * deepClone.ts exists specifically to handle circular refs, Symbol keys, getters and
 * prototypes — none of which JSON.stringify can display.
 */

export interface InspectOptions {
  maxDepth?: number;
  maxItems?: number;
  indent?: string;
}

export function inspect(value: unknown, options: InspectOptions = {}): string {
  const maxDepth = options.maxDepth ?? 6;
  const maxItems = options.maxItems ?? 100;
  const pad = options.indent ?? '  ';
  // Tracks the current ancestor chain so we can report *which* node a cycle points back to,
  // rather than just flagging that one exists.
  const seen = new Map<object, string>();

  const walk = (v: unknown, depth: number, path: string): string => {
    // ── primitives ──────────────────────────────────────────────────────
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';

    switch (typeof v) {
      case 'string':
        return JSON.stringify(v);
      case 'number':
        return Object.is(v, -0) ? '-0' : String(v); // -0 is otherwise indistinguishable from 0
      case 'boolean':
        return String(v);
      case 'bigint':
        return `${v}n`;
      case 'symbol':
        return v.toString();
      case 'function': {
        const kind = v.constructor?.name === 'GeneratorFunction' ? 'GeneratorFunction' : 'Function';
        return `[${kind}: ${v.name || 'anonymous'}]`;
      }
    }

    const obj = v as object;

    const cycle = seen.get(obj);
    if (cycle !== undefined) return `[Circular → ${cycle || 'root'}]`;
    if (depth > maxDepth) return '…';

    seen.set(obj, path);
    try {
      // ── built-ins that JSON.stringify flattens or loses ────────────────
      if (obj instanceof Date) return `Date(${obj.toISOString()})`;
      if (obj instanceof RegExp) return obj.toString();
      if (obj instanceof Error) return `${obj.name}: ${obj.message}`;
      if (obj instanceof Promise) return 'Promise { <pending> }';
      if (obj instanceof WeakMap) return 'WeakMap { <contents not enumerable> }';
      if (obj instanceof WeakSet) return 'WeakSet { <contents not enumerable> }';

      if (obj instanceof Map) {
        if (obj.size === 0) return 'Map(0) {}';
        const rows = [...obj.entries()]
          .slice(0, maxItems)
          .map(
            ([k, val], i) =>
              `${pad.repeat(depth + 1)}${walk(k, depth + 1, `${path}[k${i}]`)} => ` +
              `${walk(val, depth + 1, `${path}[v${i}]`)}`
          );
        return `Map(${obj.size}) {\n${rows.join(',\n')}\n${pad.repeat(depth)}}`;
      }

      if (obj instanceof Set) {
        if (obj.size === 0) return 'Set(0) {}';
        const rows = [...obj.values()]
          .slice(0, maxItems)
          .map((val, i) => `${pad.repeat(depth + 1)}${walk(val, depth + 1, `${path}[${i}]`)}`);
        return `Set(${obj.size}) {\n${rows.join(',\n')}\n${pad.repeat(depth)}}`;
      }

      if (Array.isArray(obj)) {
        if (obj.length === 0) return '[]';
        const rows: string[] = [];
        for (let i = 0; i < Math.min(obj.length, maxItems); i++) {
          // Holes are the whole point of the array-polyfill topics — show them.
          rows.push(
            `${pad.repeat(depth + 1)}${i in obj ? walk(obj[i], depth + 1, `${path}[${i}]`) : '<hole>'}`
          );
        }
        if (obj.length > maxItems)
          rows.push(`${pad.repeat(depth + 1)}… ${obj.length - maxItems} more`);
        return `[\n${rows.join(',\n')}\n${pad.repeat(depth)}]`;
      }

      // ── plain / class objects ──────────────────────────────────────────
      // Reflect.ownKeys, not Object.keys: it also returns Symbol keys and
      // non-enumerable properties, both of which deepClone is written to preserve.
      const keys = Reflect.ownKeys(obj);
      const proto = Object.getPrototypeOf(obj);
      const ctor =
        proto === null
          ? '[Object: null prototype] '
          : proto.constructor && proto.constructor.name !== 'Object'
            ? `${proto.constructor.name} `
            : '';

      if (keys.length === 0) return `${ctor}{}`;

      const rows = keys.slice(0, maxItems).map((k) => {
        const label = typeof k === 'symbol' ? `[${k.toString()}]` : k;
        // Read the descriptor rather than the value so getters are reported as getters
        // instead of being silently invoked and shown as a frozen snapshot.
        const d = Object.getOwnPropertyDescriptor(obj, k)!;
        if (d.get || d.set) {
          const parts = [d.get && 'get', d.set && 'set'].filter(Boolean).join('/');
          return `${pad.repeat(depth + 1)}${String(label)}: <${parts}>`;
        }
        return `${pad.repeat(depth + 1)}${String(label)}: ${walk(d.value, depth + 1, `${path}.${String(label)}`)}`;
      });
      if (keys.length > maxItems)
        rows.push(`${pad.repeat(depth + 1)}… ${keys.length - maxItems} more`);

      return `${ctor}{\n${rows.join(',\n')}\n${pad.repeat(depth)}}`;
    } finally {
      // Pop on the way out so siblings sharing a reference are not misreported as cycles.
      seen.delete(obj);
    }
  };

  return walk(value, 0, '');
}
