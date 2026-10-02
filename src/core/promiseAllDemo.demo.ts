import { defineDemo } from "@pg/demo";
import { promiseAllDemo } from "./promiseAllDemo.js";

export default defineDemo({
  title: "Native Promise.all, for comparison with the polyfill",
  cases: [
    {
      label: "mixes a resolved promise, a bare value and a timer",
      note: "Resolution order is input order, not completion order.",
      run: () => promiseAllDemo(),
    },
  ],
});
