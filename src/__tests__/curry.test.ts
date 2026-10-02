import { describe, expect, it } from "vitest";
import { curry } from "../core/curry.js";

const sum3 = (a: number, b: number, c: number) => a + b + c;

describe("curry", () => {
  it("applies one argument at a time", () => {
    expect(curry(sum3)(1)(2)(3)).toBe(6);
  });

  it("accepts arguments in any grouping", () => {
    expect(curry(sum3)(1, 2)(3)).toBe(6);
    expect(curry(sum3)(1)(2, 3)).toBe(6);
    expect(curry(sum3)(1, 2, 3)).toBe(6);
  });

  it("uses fn.length for arity", () => {
    expect(sum3.length).toBe(3);
    expect(typeof curry(sum3)(1)).toBe("function");
    expect(typeof curry(sum3)(1, 2, 3)).toBe("number");
  });

  it("calls through immediately for a zero-arity function", () => {
    expect(curry(() => 42)()).toBe(42);
  });

  it("lets a partially applied stage be reused independently", () => {
    const addTo1 = curry(sum3)(1);
    expect(addTo1(2)(3)).toBe(6);
    expect(addTo1(10)(20)).toBe(31);   // no state leaked between branches
  });

  it("preserves `this` for a method", () => {
    const obj = {
      base: 100,
      add: curry(function (this: { base: number }, a: number, b: number) {
        return this.base + a + b;
      }),
    };
    expect(obj.add(1, 2)).toBe(103);
  });
});
