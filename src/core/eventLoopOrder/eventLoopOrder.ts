/**
 * EVENT LOOP ORDER (microtasks vs macrotasks)
 *
 * Problem: predict the print order of snippets mixing synchronous code, promise callbacks
 * (microtasks) and `setTimeout` (macrotasks). Each scenario returns the ordered log so the
 * answer is testable instead of read off a console.
 *
 * Rules to recall:
 *  1. Run the current synchronous script to completion (the Promise executor is synchronous).
 *  2. Drain the ENTIRE microtask queue (promise reactions, queueMicrotask), including newly queued ones.
 *  3. Run ONE macrotask (a timer callback), then go back to step 2.
 *
 * Original: `trickyPromiseAndSetTimeout.js` had these as top-level `console.log` snippets that
 * redeclared the same `const` names; here each is an isolated, side-effect-free function.
 */

export type Scenario = () => Promise<string[]>;

/** Resolves after every timer queued at 0ms (and their microtasks) has run. */
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 5));

/** start, end, resolve, setTimeout: sync first, microtask next, macrotask last. */
export const promiseBeatsTimeout: Scenario = async () => {
  const log: string[] = [];
  log.push('start');
  setTimeout(() => log.push('setTimeout'));
  Promise.resolve().then(() => log.push('resolve'));
  log.push('end');
  await flush();
  return log;
};

/** The executor runs synchronously; `then` callbacks wait for the microtask checkpoint. */
export const executorIsSync: Scenario = async () => {
  const log: string[] = [];
  const p = new Promise<string>((resolve) => {
    log.push('1');
    resolve('success');
  });
  p.then((v) => log.push(v));
  log.push('2');
  await flush();
  return log;
};

/** Resolving inside a timer: `then` runs as a microtask right after that timer callback ends. */
export const resolveInsideTimer: Scenario = async () => {
  const log: string[] = [];
  const p = new Promise<string>((resolve) => {
    log.push('1');
    setTimeout(() => {
      log.push('time start');
      resolve('success');
      log.push('time end');
    }, 0);
    log.push('2');
  });
  p.then((v) => log.push(v));
  log.push('4');
  await flush();
  return log;
};

/** A timer scheduled by a timer goes to the BACK of the macrotask queue. */
export const nestedTimers: Scenario = async () => {
  const log: string[] = [];
  setTimeout(() => {
    log.push('timer 1');
    setTimeout(() => log.push('timer 3'), 0);
  }, 0);
  setTimeout(() => log.push('timer 2'), 0);
  log.push('start');
  await flush();
  return log;
};

/** A microtask queued inside a timer runs before the NEXT timer. */
export const microtaskInsideTimer: Scenario = async () => {
  const log: string[] = [];
  setTimeout(() => {
    log.push('timer 1');
    Promise.resolve().then(() => log.push('promise 1'));
  }, 0);
  setTimeout(() => log.push('timer 2'), 0);
  log.push('start');
  await flush();
  return log;
};

/** Microtask first (drains before any timer), and the timer it queues runs after timer 1. */
export const timerInsideMicrotask: Scenario = async () => {
  const log: string[] = [];
  Promise.resolve().then(() => {
    log.push('promise 1');
    setTimeout(() => log.push('timer 2'), 0);
  });
  setTimeout(() => {
    log.push('timer 1');
    Promise.resolve().then(() => log.push('promise 2'));
  }, 0);
  log.push('start');
  await flush();
  return log;
};

export const scenarios = {
  promiseBeatsTimeout,
  executorIsSync,
  resolveInsideTimer,
  nestedTimers,
  microtaskInsideTimer,
  timerInsideMicrotask,
} satisfies Record<string, Scenario>;

export default scenarios;
