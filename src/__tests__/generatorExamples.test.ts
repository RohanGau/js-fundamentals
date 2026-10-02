import { describe, expect, it } from "vitest";
import {
  customIterable,
  generator,
  generatorWithDelegate,
  idMaker,
  yieldAndReturn,
} from "../core/generatorExamples.js";

describe("generatorExamples", () => {
  it("generator yields i then i + 10", () => {
    expect([...generator(5)]).toEqual([5, 15]);
  });

  it("idMaker is infinite — pull it, never spread it", () => {
    const g = idMaker(10);
    expect([g.next().value, g.next().value, g.next().value]).toEqual([10, 11, 12]);
    expect(g.next().done).toBe(false);   // still going
  });

  it("idMaker defaults to 0", () => {
    expect(idMaker().next().value).toBe(0);
  });

  it("yield* delegates to the inner generator inline", () => {
    expect([...generatorWithDelegate(1)]).toEqual([1, 2, 3, 4, 11]);
  });

  it("a return value is NOT included when spreading", () => {
    expect([...yieldAndReturn()]).toEqual(["Y"]);
    const g = yieldAndReturn();
    expect(g.next()).toEqual({ value: "Y", done: false });
    expect(g.next()).toEqual({ value: "R", done: true });   // only visible via .next()
  });

  it("customIterable implements Symbol.iterator", () => {
    expect([...customIterable]).toEqual(["a", "b", "c"]);
  });

  it("each call returns an independent generator", () => {
    const a = idMaker(0);
    const b = idMaker(0);
    a.next();
    expect(b.next().value).toBe(0);
  });
});
