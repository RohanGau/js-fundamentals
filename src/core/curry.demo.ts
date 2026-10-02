import { defineDemo } from "@pg/demo";
import { curry } from "./curry.js";

const sum3 = (a: number, b: number, c: number) => a + b + c;

export default defineDemo({
  cases: [
    {
      label: "one argument at a time",
      run: () => curry(sum3)(1)(2)(3),
    },
    {
      label: "any grouping works — arity comes from fn.length",
      note: `sum3.length is ${sum3.length}, so curry collects until it has that many.`,
      run: () => ({
        "(1)(2)(3)": curry(sum3)(1)(2)(3),
        "(1, 2)(3)": curry(sum3)(1, 2)(3),
        "(1)(2, 3)": curry(sum3)(1)(2, 3),
        "(1, 2, 3)": curry(sum3)(1, 2, 3),
      }),
    },
    {
      label: "a partial application is reusable and leaks no state",
      run: () => {
        const addTo1 = curry(sum3)(1);
        return { first: addTo1(2)(3), second: addTo1(10)(20) };
      },
    },
    {
      label: "an incomplete application is still a function",
      run: () => curry(sum3)(1),
    },
  ],
});
