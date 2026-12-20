import { describe, expect, it } from 'vitest';
import { scenarios } from '../core/eventLoopOrder.js';

describe('eventLoopOrder', () => {
  it('promise beats timer', async () => {
    expect(await scenarios.promiseBeatsTimeout()).toEqual([
      'start',
      'end',
      'resolve',
      'setTimeout',
    ]);
  });
  it('executor is synchronous', async () => {
    expect(await scenarios.executorIsSync()).toEqual(['1', '2', 'success']);
  });
  it('resolve inside a timer', async () => {
    expect(await scenarios.resolveInsideTimer()).toEqual([
      '1',
      '2',
      '4',
      'time start',
      'time end',
      'success',
    ]);
  });
  it('nested timers go to the back of the queue', async () => {
    expect(await scenarios.nestedTimers()).toEqual(['start', 'timer 1', 'timer 2', 'timer 3']);
  });
  it('microtask inside a timer runs before the next timer', async () => {
    expect(await scenarios.microtaskInsideTimer()).toEqual([
      'start',
      'timer 1',
      'promise 1',
      'timer 2',
    ]);
  });
  it('timer inside a microtask', async () => {
    expect(await scenarios.timerInsideMicrotask()).toEqual([
      'start',
      'promise 1',
      'timer 1',
      'promise 2',
      'timer 2',
    ]);
  });
});
