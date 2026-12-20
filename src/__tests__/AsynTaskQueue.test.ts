import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsyncTaskQueue, type Task } from '../patterns/AsynTaskQueue.js';

/** Helper to create a controllable deferred promise for deterministic concurrency tests. */
function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('AsyncTaskQueue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('defaults to concurrency = 1 and executes tasks sequentially in FIFO order', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const queue = new AsyncTaskQueue<string>();
    const events: string[] = [];

    const task1: Task<string> = () =>
      new Promise((resolve) => {
        events.push('start:1');
        setTimeout(() => {
          events.push('end:1');
          resolve('Task 1 completed');
        }, 3000);
      });

    const task2: Task<string> = () =>
      new Promise((_, reject) => {
        events.push('start:2');
        setTimeout(() => {
          events.push('end:2');
          reject('Task 2 rejected');
        }, 100);
      });

    const task3: Task<string> = () =>
      new Promise((resolve) => {
        events.push('start:3');
        setTimeout(() => {
          events.push('end:3');
          resolve('Task 3 completed');
        }, 1000);
      });

    queue.queueTask(task1);
    queue.queueTask(task2);
    queue.queueTask(task3);

    // Only task1 has started at t = 0; task2 & task3 are pending
    expect(events).toEqual(['start:1']);
    expect(queue.runningCount).toBe(1);
    expect(queue.pendingCount).toBe(2);

    await vi.advanceTimersByTimeAsync(2999);
    expect(events).toEqual(['start:1']);

    // task1 resolves at 3000ms -> task2 starts immediately
    await vi.advanceTimersByTimeAsync(1);
    expect(events).toEqual(['start:1', 'end:1', 'start:2']);
    expect(queue.runningCount).toBe(1);
    expect(queue.pendingCount).toBe(1);
    expect(logSpy).toHaveBeenCalledWith('Task completed with result:', 'Task 1 completed');

    // task2 rejects at +100ms -> error logged, task3 starts immediately
    await vi.advanceTimersByTimeAsync(100);
    expect(events).toEqual(['start:1', 'end:1', 'start:2', 'end:2', 'start:3']);
    expect(queue.runningCount).toBe(1);
    expect(queue.pendingCount).toBe(0);
    expect(logSpy).toHaveBeenCalledWith('Error executing task', 'Task 2 rejected');

    // task3 resolves at +1000ms
    await vi.advanceTimersByTimeAsync(1000);
    expect(events).toEqual(['start:1', 'end:1', 'start:2', 'end:2', 'start:3', 'end:3']);
    expect(queue.runningCount).toBe(0);
    expect(queue.pendingCount).toBe(0);
    expect(logSpy).toHaveBeenCalledWith('Task completed with result:', 'Task 3 completed');
    expect(logSpy).toHaveBeenCalledTimes(3);
  });

  it('caps active concurrent tasks to the configured concurrency limit', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const queue = new AsyncTaskQueue<number>(2);

    let active = 0;
    let maxActive = 0;
    const deferreds = Array.from({ length: 5 }, () => createDeferred<number>());

    deferreds.forEach((d) => {
      queue.queueTask(async () => {
        active += 1;
        maxActive = Math.max(maxActive, active);
        const value = await d.promise;
        active -= 1;
        return value;
      });
    });

    expect(active).toBe(2);
    expect(maxActive).toBe(2);
    expect(queue.runningCount).toBe(2);
    expect(queue.pendingCount).toBe(3);

    // Resolving task 0 frees 1 slot -> task 2 starts
    deferreds[0].resolve(0);
    await Promise.resolve();
    await Promise.resolve();
    expect(active).toBe(2);
    expect(queue.pendingCount).toBe(2);

    // Resolving remaining tasks drains the queue
    deferreds[1].resolve(1);
    deferreds[2].resolve(2);
    await Promise.resolve();
    await Promise.resolve();
    expect(active).toBe(2);
    expect(queue.pendingCount).toBe(0);

    deferreds[3].resolve(3);
    deferreds[4].resolve(4);
    await vi.runAllTimersAsync();

    expect(active).toBe(0);
    expect(maxActive).toBe(2);
    expect(queue.runningCount).toBe(0);
    expect(queue.pendingCount).toBe(0);
  });

  it('backfills a freed slot immediately when a faster task finishes out of order', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const queue = new AsyncTaskQueue<string>(2);
    const order: string[] = [];

    const makeTask =
      (id: string, ms: number): Task<string> =>
      () =>
        new Promise((resolve) => {
          order.push(`start:${id}`);
          setTimeout(() => {
            order.push(`end:${id}`);
            resolve(id);
          }, ms);
        });

    queue.queueTask(makeTask('A', 500));
    queue.queueTask(makeTask('B', 100));
    queue.queueTask(makeTask('C', 150));

    expect(order).toEqual(['start:A', 'start:B']);

    // B finishes at 100ms while A is still running -> C starts immediately at 100ms
    await vi.advanceTimersByTimeAsync(100);
    expect(order).toEqual(['start:A', 'start:B', 'end:B', 'start:C']);

    // C finishes at 250ms (100 + 150) before A finishes at 500ms
    await vi.advanceTimersByTimeAsync(150);
    expect(order).toEqual(['start:A', 'start:B', 'end:B', 'start:C', 'end:C']);

    await vi.advanceTimersByTimeAsync(250);
    expect(order).toEqual(['start:A', 'start:B', 'end:B', 'start:C', 'end:C', 'end:A']);
    expect(logSpy.mock.calls).toEqual([
      ['Task completed with result:', 'B'],
      ['Task completed with result:', 'C'],
      ['Task completed with result:', 'A'],
    ]);
  });

  it('isolates both async rejections and synchronous throws without stalling the queue', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const queue = new AsyncTaskQueue<string>(1);
    const asyncErr = new Error('async boom');
    const syncErr = new Error('sync boom');

    queue.queueTask(() => Promise.reject(asyncErr));
    queue.queueTask(() => {
      throw syncErr;
    });
    queue.queueTask(async () => 'recovered');

    await vi.runAllTimersAsync();

    expect(queue.runningCount).toBe(0);
    expect(queue.pendingCount).toBe(0);
    expect(logSpy).toHaveBeenNthCalledWith(1, 'Error executing task', asyncErr);
    expect(logSpy).toHaveBeenNthCalledWith(2, 'Error executing task', syncErr);
    expect(logSpy).toHaveBeenNthCalledWith(3, 'Task completed with result:', 'recovered');
  });

  it('can be reused after the queue completely drains', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const queue = new AsyncTaskQueue<number>(2);

    queue.queueTask(async () => 1);
    queue.queueTask(async () => 2);
    await vi.runAllTimersAsync();

    expect(logSpy).toHaveBeenCalledTimes(2);

    queue.queueTask(async () => 3);
    await vi.runAllTimersAsync();

    expect(logSpy).toHaveBeenNthCalledWith(3, 'Task completed with result:', 3);
  });

  it('supports dynamically queueing new tasks from inside an active task', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const queue = new AsyncTaskQueue<string>(1);

    queue.queueTask(async () => {
      queue.queueTask(async () => 'child-task');
      return 'parent-task';
    });

    await vi.runAllTimersAsync();

    expect(logSpy.mock.calls).toEqual([
      ['Task completed with result:', 'parent-task'],
      ['Task completed with result:', 'child-task'],
    ]);
  });

  it('runs all tasks concurrently when concurrency exceeds queued count or is Infinity', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const queue = new AsyncTaskQueue<number>(Infinity);
    let started = 0;

    const d1 = createDeferred<number>();
    const d2 = createDeferred<number>();
    const d3 = createDeferred<number>();

    queue.queueTask(() => {
      started += 1;
      return d1.promise;
    });
    queue.queueTask(() => {
      started += 1;
      return d2.promise;
    });
    queue.queueTask(() => {
      started += 1;
      return d3.promise;
    });

    expect(started).toBe(3);
    expect(queue.runningCount).toBe(3);
    expect(queue.pendingCount).toBe(0);

    d1.resolve(1);
    d2.resolve(2);
    d3.resolve(3);
    await vi.runAllTimersAsync();

    expect(queue.runningCount).toBe(0);
  });

  it('throws RangeError for invalid concurrency values (0, negative, float, NaN)', () => {
    expect(() => new AsyncTaskQueue(0)).toThrow(RangeError);
    expect(() => new AsyncTaskQueue(-2)).toThrow(RangeError);
    expect(() => new AsyncTaskQueue(1.5)).toThrow(RangeError);
    expect(() => new AsyncTaskQueue(Number.NaN)).toThrow(RangeError);
  });

  it('supports mixed resolved value types using the default generic <unknown>', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const queue = new AsyncTaskQueue();

    queue.queueTask(async () => 42);
    queue.queueTask(async () => ({ ok: true }));
    queue.queueTask(async () => undefined);

    await vi.runAllTimersAsync();

    expect(logSpy.mock.calls).toEqual([
      ['Task completed with result:', 42],
      ['Task completed with result:', { ok: true }],
      ['Task completed with result:', undefined],
    ]);
  });
});
