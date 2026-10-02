import { describe, expect, it } from "vitest";
import { myReduce } from "../polyfills/arrayReduce.js";
import "../polyfills/arrayReduce.js";

describe("myReduce", () => {
  it("sums with an initial value", () => {
    expect([1, 2, 3].myReduce((acc, x) => acc + x, 0)).toBe(6);
  });

  it("uses the first element when no initial value is given", () => {
    expect(myReduce<number, number>([1, 2, 3], (acc, x) => acc + x)).toBe(6);
  });

  it("skips holes when seeding from the array", () => {
    const sparse = [, 2, 3] as unknown as number[];
    expect(myReduce<number, number>(sparse, (acc, x) => acc + x)).toBe(5);
  });

  it("throws on an empty array with no initial value", () => {
    expect(() => myReduce<number, number>([], (a, b) => a + b)).toThrow(TypeError);
  });

  it("throws TypeError on a non-function callback", () => {
    expect(() => myReduce([1], null as never, 0)).toThrow(TypeError);
  });
});
