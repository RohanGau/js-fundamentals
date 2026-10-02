import { describe, expect, it, vi } from "vitest";
import { memoize } from "../core/memoize.js";

describe("memoize", () => {
  it("computes once per distinct argument", () => {
    const spy = vi.fn((n: number) => n * 2);
    const m = memoize(spy);
    expect([m(2), m(2), m(3)]).toEqual([4, 4, 6]);
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
