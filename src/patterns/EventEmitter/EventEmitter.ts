/**
 * EVENT EMITTER (publish / subscribe)
 *
 * Problem: `subscribe(event, cb)` returns a handle with `release()`; `emit(event, ...args)` calls
 * every current listener of that event with the args, synchronously, in subscription order.
 *
 * Invariants: releasing is idempotent; releasing during an emit does not skip other listeners
 * (we iterate a snapshot); empty event buckets are deleted so the Map cannot leak.
 * Extras: `once`, `listenerCount`.
 *
 * Original bugs fixed: `subscriptions.length` on a Set is `undefined`, so empty buckets were
 * never removed; emitting an unknown event used `console.warn`; the array version de-duplicated
 * callbacks so subscribing the same fn twice silently dropped the second.
 */

export type Listener<A extends unknown[] = any[]> = (...args: A) => void;

export interface Subscription {
  release(): void;
}

export class EventEmitter<Events extends Record<string, unknown[]> = Record<string, any[]>> {
  // What it is: Map<event, Set<entry>>. Entries are wrapper objects, not raw callbacks, so the
  // same function can be subscribed twice and each subscription releases independently.
  private readonly listeners = new Map<keyof Events, Set<{ cb: Listener }>>();

  subscribe<K extends keyof Events>(event: K, cb: Listener<Events[K]>): Subscription {
    let bucket = this.listeners.get(event);
    if (!bucket) this.listeners.set(event, (bucket = new Set()));
    const entry = { cb: cb as Listener };
    bucket.add(entry);
    return {
      release: () => {
        const current = this.listeners.get(event);
        if (!current) return;
        current.delete(entry);
        if (current.size === 0) this.listeners.delete(event);
      },
    };
  }

  once<K extends keyof Events>(event: K, cb: Listener<Events[K]>): Subscription {
    const sub = this.subscribe(event, ((...args: Events[K]) => {
      sub.release();
      cb(...args);
    }) as Listener<Events[K]>);
    return sub;
  }

  /** Returns true when at least one listener ran. */
  emit<K extends keyof Events>(event: K, ...args: Events[K]): boolean {
    const bucket = this.listeners.get(event);
    if (!bucket) return false;
    for (const { cb } of [...bucket]) cb.apply(this, args); // snapshot: safe against release()
    return true;
  }

  listenerCount(event: keyof Events): number {
    return this.listeners.get(event)?.size ?? 0;
  }
}

export default EventEmitter;
