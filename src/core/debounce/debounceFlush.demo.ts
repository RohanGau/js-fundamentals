import { defineDemo } from "@pg/demo";
import { debounceFlush } from "./debounceFlush.js";

export default defineDemo({
  title: "debounceFlush(fn, wait) — trailing debounce with .cancel() and .flush()",
  cases: [
    {
      label: ".flush() runs the pending call immediately before wait elapses",
      async run({ log, wait }) {
        let count = 0;
        const save = debounceFlush((draft: string) => {
          count += 1;
          log(`saved #${count}: "${draft}"`);
        }, 200);

        save("v1");
        save("v2");
        await wait(50);
        log("flushing early");
        save.flush();
        await wait(200);

        return { count };
      },
    },
    {
      label: ".cancel() aborts a pending call and .flush() afterward is a no-op",
      async run({ log, wait }) {
        const seen: string[] = [];
        const d = debounceFlush((v: string) => {
          seen.push(v);
          log(`invoked with "${v}"`);
        }, 100);

        d("dropped");
        await wait(40);
        d.cancel();
        log("cancelled; calling flush() should do nothing");
        d.flush();
        await wait(120);

        return { seen };
      },
    },
  ],
});
