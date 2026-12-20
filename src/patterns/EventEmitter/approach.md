# EventEmitter (publish / subscribe)

Code: [`EventEmitter.ts`](./EventEmitter.ts), tests: [`EventEmitter.test.ts`](./EventEmitter.test.ts), step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

A tiny pub/sub hub. `subscribe(event, cb)` registers a listener and returns a handle with `release()`. `emit(event, ...args)` synchronously calls every current listener of that event, in subscription order. Extras: `once` and `listenerCount`.

## 2. 30-second interview pitch

> "I keep a `Map` from event name to a `Set` of listener entries. `subscribe` adds an entry and returns a `release()` closure that removes exactly that entry, so unsubscribing needs no reference to the callback. `emit` iterates a snapshot of the bucket, so a listener that releases itself mid-emit cannot make me skip a neighbour. Empty buckets are deleted so the Map cannot leak event names."

## 3. Runtime mechanics

- `Map<event, Set<{ cb }>>`: Set iteration is insertion order, so ordering is free.
- Entries are wrapper objects, not raw callbacks. Subscribing the same function twice gives two entries and two calls, and each `release()` removes only its own.
- `emit` copies the bucket (`[...bucket]`) before looping. Without it, `once` (which releases inside the callback) would mutate the Set while iterating it. JS Set iteration does visit items added during iteration, so a snapshot also stops a listener added mid-emit from firing in the same emit.
- `once` wraps the callback: release first, then call, so a throwing callback still cannot fire twice.
- Everything is synchronous. There is no event loop hop; an exception in one listener propagates out of `emit` and skips the remaining listeners (a known trade-off).

## 4. TypeScript typing choices

- `EventEmitter<Events extends Record<string, unknown[]>>` maps each event name to its argument tuple, so `emit('save', 1)` and `subscribe('save', (id: number) => ...)` are checked together. Default `Record<string, any[]>` keeps untyped use easy.
- `keyof Events` keys the Map, `K extends keyof Events` threads the specific tuple through `Listener<Events[K]>`.
- One `as Listener` cast at the storage boundary: the Map holds many tuple types, so the heterogeneous store is erased once, privately.

## 5. Complexity

- subscribe: O(1). release: O(1). emit: O(L) for L listeners on that event (plus O(L) for the snapshot). listenerCount: O(1). Space O(total listeners).

## 6. Pitfalls

- `Set.length` is `undefined`; use `.size` (the original bug that stopped bucket cleanup).
- Deduplicating by callback silently drops a second subscription of the same function.
- Iterating the live Set while listeners release or add.
- Forgetting to `release()` in components: classic memory leak (the emitter holds a strong reference to the closure).
- `this` inside listeners: `cb.apply(this, args)` binds the emitter; arrow functions ignore it.

## 7. Follow-up questions

- How would you make listener errors isolated? (try/catch per listener, collect or rethrow after.)
- Async emit (`await Promise.all`) versus sync? Ordering and back-pressure.
- Wildcards (`user.*`), priorities, `prependListener`?
- `off(event, cb)` style API versus a handle: trade-offs with duplicate callbacks.
- Max listener warning like Node's, and `WeakRef` listeners.
- Compare with DOM `EventTarget`, Node `EventEmitter`, RxJS `Subject`.
