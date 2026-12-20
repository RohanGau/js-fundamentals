/**
 * TIMER UTILITIES
 *
 * 1. `setIntervalWithTimeout(fn, ms)`: setInterval built from recursive setTimeout. The next tick
 *    is scheduled only AFTER the callback runs, so slow callbacks never overlap or queue up.
 * 2. `TimerRegistry`: wraps setTimeout so `clearAll()` cancels every pending timer (the classic
 *    "clear all timeouts" question).
 *
 * Invariant: after `clear()` / `clearAll()` no callback fires.
 *
 * Original bugs fixed: `clearAllTimeout` called itself instead of `clearTimeout` (infinite
 * recursion); ids were never removed once a timer fired (leak); monkey-patching `window.setTimeout`
 * is replaced by an explicit, testable registry.
 */

type Handle = ReturnType<typeof setTimeout>;

export function setIntervalWithTimeout(fn: () => void, ms: number): () => void {
  let handle: Handle | undefined;
  let stopped = false;
  const tick = () => {
    handle = setTimeout(() => {
      if (stopped) return;
      fn();
      if (!stopped) tick(); // fn may have called the returned clear()
    }, ms);
  };
  tick();
  return () => {
    stopped = true;
    if (handle !== undefined) clearTimeout(handle);
  };
}

export class TimerRegistry {
  private readonly ids = new Set<Handle>();

  setTimeout(fn: () => void, ms: number): Handle {
    const id = setTimeout(() => {
      this.ids.delete(id); // forget fired timers so the set cannot grow forever
      fn();
    }, ms);
    this.ids.add(id);
    return id;
  }

  clear(id: Handle): void {
    clearTimeout(id);
    this.ids.delete(id);
  }

  clearAll(): void {
    for (const id of this.ids) clearTimeout(id);
    this.ids.clear();
  }

  get pending(): number {
    return this.ids.size;
  }
}

export default setIntervalWithTimeout;
