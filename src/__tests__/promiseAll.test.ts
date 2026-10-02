import { describe, expect, it } from "vitest";
import { promiseAll } from "../polyfills/promiseAll.js";

describe("promiseAll", () => {
  it("resolves in input order, not settle order", async () => {
    const slow = new Promise((r) => setTimeout(() => r("first"), 20));
    await expect(promiseAll([slow, Promise.resolve("second")])).resolves.toEqual([
      "first",
      "second",
    ]);
  });

  it("passes non-promise values through", async () => {
    await expect(promiseAll([Promise.resolve(1), 2, 3])).resolves.toEqual([1, 2, 3]);
  });

  it("resolves immediately for an empty iterable", async () => {
    await expect(promiseAll([])).resolves.toEqual([]);
  });

  it("rejects with the first rejection", async () => {
    await expect(promiseAll([Promise.resolve(1), Promise.reject("boom")])).rejects.toBe("boom");
  });
});
