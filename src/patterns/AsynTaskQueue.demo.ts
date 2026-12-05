import { defineDemo } from "@pg/demo";
import { AsyncTaskQueue, type Task } from "./AsynTaskQueue.js";

export default defineDemo({
  title: "AsyncTaskQueue — bounded-concurrency FIFO task queue",
  cases: [
    {
      label: "concurrency = 1 runs tasks sequentially and isolates rejections",
      note: "task1 (300ms) finishes first, task2 (100ms) rejects without blocking task3 (200ms).",
      async run({ wait }) {
        const manager = new AsyncTaskQueue<string>(1);

        const task1: Task<string> = () =>
          new Promise((resolve) => {
            setTimeout(() => resolve("Task 1 completed"), 300);
          });

        const task2: Task<string> = () =>
          new Promise((_, reject) => {
            setTimeout(() => reject("Task 2 rejected"), 100);
          });

        const task3: Task<string> = () =>
          new Promise((resolve) => {
            setTimeout(() => resolve("Task 3 completed"), 200);
          });

        manager.queueTask(task1);
        manager.queueTask(task2);
        manager.queueTask(task3);

        await wait(700);
      },
    },
    {
      label: "concurrency = 2 runs two tasks in parallel and backfills on settle",
      async run({ log, wait }) {
        const manager = new AsyncTaskQueue<string>(2);

        const makeTask =
          (name: string, ms: number): Task<string> =>
          () =>
            new Promise((resolve) => {
              log(`start ${name}`);
              setTimeout(() => {
                log(`end ${name}`);
                resolve(name);
              }, ms);
            });

        manager.queueTask(makeTask("A", 200));
        manager.queueTask(makeTask("B", 80));
        manager.queueTask(makeTask("C", 100));

        await wait(300);
      },
    },
  ],
});
