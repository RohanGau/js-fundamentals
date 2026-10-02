import { defineDemo } from "@pg/demo";
import deepEqual from "./deepEqual.js";

export default defineDemo({
  title: "deepEqual — structural equality, not reference equality",
  cases: [
    {
      label: "primitives and identical references",
      run: () => ({
        "0 vs 0": deepEqual(0, 0),
        "true vs 1": deepEqual(true, 1),
        "null vs null": deepEqual(null, null),
      }),
    },
    {
      label: "arrays compare element-wise, in order",
      run: () => ({
        "[1,2,3] vs [1,2,3]": deepEqual([1, 2, 3], [1, 2, 3]),
        "[1,2,3] vs [1,3,2]": deepEqual([1, 2, 3], [1, 3, 2]),
        "[1] vs ['1']": deepEqual([1], ["1"]),
      }),
    },
    {
      label: "nested objects",
      run: () => deepEqual({ a: { b: [1, { c: 2 }] } }, { a: { b: [1, { c: 2 }] } }),
    },
    {
      label: "note: this implementation logs on every recursion",
      note: "Those console lines are captured into the timeline above — they are not from the playground.",
      run: () => deepEqual({ x: 1 }, { x: 1 }),
    },
  ],
});
