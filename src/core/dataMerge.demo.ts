import { defineDemo } from "@pg/demo";
import dataMerge from "./dataMerge.js";

export default defineDemo({
  title: "Merge workout sessions per user",
  cases: [
    {
      label: "durations sum, equipment is union-ed and sorted",
      run: () =>
        dataMerge([
          { user: 8, duration: 50, equipment: ["bench"] },
          { user: 7, duration: 150, equipment: ["dumbbell", "kettlebell"] },
          { user: 8, duration: 50, equipment: ["bench"] },
          { user: 7, duration: 150, equipment: ["bench", "kettlebell"] },
        ]),
    },
    {
      label: "first-seen order is preserved (Map iteration order)",
      run: () =>
        dataMerge([
          { user: 3, duration: 10, equipment: [] },
          { user: 1, duration: 10, equipment: [] },
          { user: 3, duration: 5, equipment: [] },
        ]).map((s) => s.user),
    },
    { label: "empty input", run: () => dataMerge([]) },
  ],
});
