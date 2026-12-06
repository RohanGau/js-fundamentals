import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { debounceFlush } from "./debounceFlush.js";

describe("debounceFlush", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("coalesces rapid calls into one trailing invocation with the latest args", () => {
    const spy = vi.fn();
    const d = debounceFlush(spy, 100);

    d("a");
    d("b");
    d("c");
    expect(spy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(99);
    expect(spy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("c");
  });

  it("preserves dynamic `this` context on both timer expiry and .flush()", () => {
    const seen: unknown[] = [];
    const obj = {
      id: 42,
      run: debounceFlush(function (this: unknown, label: string) {
        seen.push({ ctx: this, label });
      }, 100),
    };

    obj.run("via-timer");
    vi.advanceTimersByTime(100);

    obj.run("via-flush");
    obj.run.flush();

    expect(seen).toEqual([
      { ctx: obj, label: "via-timer" },
      { ctx: obj, label: "via-flush" },
    ]);
  });

  it(".flush() immediately executes pending work and cancels the remaining timer", () => {
    const spy = vi.fn();
    const d = debounceFlush(spy, 100);

    d("draft-1");
    d("draft-2");
    vi.advanceTimersByTime(40);

    d.flush();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("draft-2");

    // Advancing past original wait must not double-fire
    vi.advanceTimersByTime(200);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it(".flush() is an idempotent no-op when idle or called twice", () => {
    const spy = vi.fn();
    const d = debounceFlush(spy, 100);

    d.flush();
    expect(spy).not.toHaveBeenCalled();

    d("once");
    d.flush();
    d.flush();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it(".cancel() aborts a pending call so neither timer expiry nor .flush() fires it", () => {
    const spy = vi.fn();
    const d = debounceFlush(spy, 100);

    d("stale");
    vi.advanceTimersByTime(50);
    d.cancel();
    d.flush();
    vi.advanceTimersByTime(200);

    expect(spy).not.toHaveBeenCalled();

    // Still usable for future calls after cancel
    d("fresh");
    vi.advanceTimersByTime(100);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("fresh");
  });

  it("handles re-entrant calls made from inside fn without clobbering the new call", () => {
    const calls: string[] = [];
    const d = debounceFlush((value: string) => {
      calls.push(value);
      if (value === "first") {
        d("second");
      }
    }, 50);

    d("first");
    d.flush();
    expect(calls).toEqual(["first"]);

    vi.advanceTimersByTime(50);
    expect(calls).toEqual(["first", "second"]);
  });
});
