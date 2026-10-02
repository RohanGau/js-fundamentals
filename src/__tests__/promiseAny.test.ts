import { describe, expect, it } from "vitest";
import { promiseAny } from "../polyfills/promiseAny.js";

describe("promiseAny", () => {
  it("returns the first fulfilment, ignoring earlier rejections", async () => {
    await expect(promiseAny([Promise.reject("x"), Promise.resolve(2)])).resolves.toBe(2);
  });

  it("aggregates every error when all reject", async () => {
    const err = await promiseAny([Promise.reject("x"), Promise.reject("y")]).catch((e) => e);
    expect(err).toBeInstanceOf(AggregateError);
    expect(err.errors).toEqual(["x", "y"]);
  });

  it("rejects with AggregateError for an empty iterable", async () => {
    await expect(promiseAny([])).rejects.toBeInstanceOf(AggregateError);
  });
});
