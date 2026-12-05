/** Debounce: delays function execution until after wait ms have elapsed since the last call. */

interface DebouncedFunction<TArgs extends unknown[]> { // interface DebouncedFunction<TArgs extends unknown[]> — Callable Object Interface
  (...args: TArgs): void;
  cancel: () => void;
} // What it is: In JavaScript, functions are objects that can carry properties (like .cancel).
//  An interface with a call signature (...args: TArgs): void plus a method cancel: () => void describes a value you can both invoke as a function and call .cancel() on.
// How to explain it: "Because debounced is both callable and exposes a .cancel() cleanup method,
// a plain arrow function type (args) => void isn't enough—a callable interface models a function with attached control methods."


function debounce<TArgs extends unknown[]>( // <TArgs extends unknown[]> — Variadic Tuple Type (Instead of any[])
  // What it is: TArgs captures the exact positional tuple of parameter types of func (e.g., [query: string, page: number]). The constraint extends unknown[] tells TypeScript TArgs must be a list of arguments so it can be spread with ...args: TArgs.
  // How to explain it: "If I used ...args: any[], callers could pass wrong argument types or wrong argument counts to the debounced function without any compile error. Using a generic tuple TArgs extends unknown[] forwards the original function's exact parameter signature and autocomplete."
  fn: (...args: TArgs) => unknown, // func: (...args: TArgs) => unknown — Safe Return Type (Instead of void or any)
  // What it is: func might return void, a number, or a Promise (for example, an async API call whose return value debounce ignores).
  // How to explain it: "If I typed func as (...args: TArgs) => void, TypeScript allows functions returning values in most cases, though => unknown explicitly communicates that func can return anything while debounce safely ignores its return value."
  wait: number
) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null; //ReturnType<typeof setTimeout> | null — Environment-Agnostic Timer ID
  // What it is: ReturnType<T> extracts whatever type setTimeout returns in the active TypeScript environment (number in browsers, NodeJS.Timeout in Node.js).
  // How to explain it: "Hardcoding number breaks in Node.js environments where @types/node defines setTimeout as returning NodeJS.Timeout. ReturnType<typeof setTimeout> makes the utility portable across browser, Node, and test runners." 

  if (timeoutId !== null) {
    clearTimeout(timeoutId);
  }

  const debounced = function(
    this: unknown, // this: unknown — Explicit this Context Parameter
    // What it is: A fake first parameter (erased at compile time) that tells TypeScript debounced accepts any this context when called as a method on an object or DOM element, without turning this into unsafe any.
    // How to explain it: "Under noImplicitThis, TypeScript flags this inside a standalone function expression unless it is typed. this: unknown lets debounced preserve dynamic this binding via func.apply(this, args) without weakening type safety."
    ...args: TArgs
  ): void {
    timeoutId = setTimeout(() => {
      timeoutId = null;
      fn.apply(this, args);
    }, wait);
  } as DebouncedFunction<TArgs> // as DebouncedFunction<TArgs> — Localized Type Assertion for Two-Step Assignment
  // What it is: A narrow type assertion right where debounced is created, immediately followed by assigning debounced.cancel = ....
  // How to explain it: "In JavaScript, you define the function first and attach .cancel on the next line. Before .cancel is attached, TypeScript sees a plain function missing cancel. A localized assertion bridges those two lines while keeping the public function signature completely type-safe." (Note: In TypeScript 5+, Object.assign(fn, { cancel }) achieves the exact same thing with zero as assertions.)

  debounced.cancel =() => {
    if(timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  }

  return debounced;
}



// export function debounce<T extends (...args: any[]) => void>(func: T, wait = 0) {
//   let timeoutId: ReturnType<typeof setTimeout> | null = null;

//   return function debounced(this: unknown, ...args: Parameters<T>) {
//     const context = this;
//     if (timeoutId) clearTimeout(timeoutId);

//     timeoutId = setTimeout(() => {
//       timeoutId = null;
//       func.apply(context, args);
//     }, wait);
//   };
// }

export default debounce;
