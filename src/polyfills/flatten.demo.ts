import { defineDemo } from "@pg/demo";
import { flatten } from "./flatten.js";

export default defineDemo({
  title: "flatten — iterative, so deep nesting cannot blow the call stack",
  cases: [
    { label: "mixed nesting", run: () => flatten([1, [2, [3, [4]]], 5]) },
    { label: "empty array", run: () => flatten([]) },
    { label: "already flat", run: () => flatten([1, 2, 3]) },
    {
      label: "1,000 levels deep — a recursive implementation would risk a stack overflow",
      run: () => {
        let deep: unknown[] = [0];
        for (let i = 0; i < 1000; i++) deep = [deep];
        return { depth: 1000, result: flatten(deep) };
      },
    },
    {
      label: "it always flattens fully — there is no depth argument",
      note: "Array.prototype.flat(1) would stop after one level. This cannot.",
      run: () => ({ flatten: flatten([1, [2, [3]]]), "native flat(1)": [1, [2, [3]]].flat(1) }),
    },
  ],
});
