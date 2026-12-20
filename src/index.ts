export * from './polyfills/classNames/classNames.js';
export * from './polyfills/arrayMap/arrayMap.js';
export * from './polyfills/arrayFilter/arrayFilter.js';
export * from './polyfills/arrayReduce/arrayReduce.js';
export * from './polyfills/promiseAll/promiseAll.js';
export * from './polyfills/promiseAny/promiseAny.js';
export * from './polyfills/flatten/flatten.js';

export * from './core/debounce/debounce.js';
export * from './core/memoize/memoize.js';
export * from './core/throttle/throttle.js';
export * from './core/curry/curry.js';
export * from './core/deepClone/deepClone.js';
export * from './core/generatorExamples/generatorExamples.js';
export * from './core/promiseAllDemo/promiseAllDemo.js';
export * from './core/compose/compose.js';
export * from './core/partial/partial.js';
export * from './core/retry/retry.js';
export * from './core/fetchWithTimeout/fetchWithTimeout.js';
export * from './core/deepFreeze/deepFreeze.js';
export * from './core/immutableUpdate/immutableUpdate.js';
export * from './core/excludeItems/excludeItems.js';
export * from './core/timers/timers.js';
export * from './core/cssChain/cssChain.js';
export * from './core/eventLoopOrder/eventLoopOrder.js';

export * from './patterns/EventEmitter/EventEmitter.js';
export * from './patterns/lru/lru.js';
export * from './patterns/singleton/singleton.js';
export * from './patterns/factory/factory.js';
export * from './patterns/decorator/decorator.js';
export * from './patterns/modulePattern/modulePattern.js';
export * from './patterns/objectCreation/objectCreation.js';

// default-only modules
export { default as deepEqual } from './core/deepEqual/deepEqual.js';
export { default as dataMerge } from './core/dataMerge/dataMerge.js';

// WS4 legacy migration (wip)
export * from './core/throttleLeadingTrailing/throttleLeadingTrailing.js';
export * from './core/curryAdvanced/curryAdvanced.js';
export * from './core/memoizeVariadic/memoizeVariadic.js';
export * from './core/poll/poll.js';
export * from './core/cloneRegExp/cloneRegExp.js';
export * from './core/formValidation/formValidation.js';
