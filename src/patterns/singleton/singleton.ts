/**
 * SINGLETON
 *
 * Problem: guarantee one shared instance per process. Three common JS shapes:
 *  1. class with a private constructor + static `getInstance()`,
 *  2. closure / IIFE that lazily creates and caches the instance,
 *  3. ES modules themselves: a module is evaluated once, so `export const x = ...` is a singleton.
 *
 * Invariant: `getInstance() === getInstance()`.
 *
 * Original bug fixed: `singleton.js` declared `class Singleton` and `const Singleton` in the same
 * scope (SyntaxError) and used `new` with a constructor that returned a cached instance, which
 * hides the pattern from callers and from TypeScript.
 *
 * Trade-offs: global mutable state hurts test isolation; expose `reset()` for tests only, or prefer
 * dependency injection.
 */

export class Config {
  private static instance: Config | undefined;
  private readonly data = new Map<string, unknown>();

  // `private` constructor: `new Config()` is a compile-time error outside this class.
  private constructor() {}

  static getInstance(): Config {
    return (Config.instance ??= new Config());
  }

  /** Test seam only. */
  static reset(): void {
    Config.instance = undefined;
  }

  set(key: string, value: unknown): this {
    this.data.set(key, value);
    return this;
  }

  get<T = unknown>(key: string): T | undefined {
    return this.data.get(key) as T | undefined;
  }
}

/** Closure flavour: works for any factory, no class needed. */
export function singleton<T>(create: () => T): () => T {
  let instance: T | undefined;
  let created = false; // flag, so a factory returning undefined/null/0 still runs only once
  return () => {
    if (!created) {
      instance = create();
      created = true;
    }
    return instance as T;
  };
}

export default Config;
