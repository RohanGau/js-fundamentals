/**
 * Flatten an array of arbitrary depth without mutating the original.
 * Uses an explicit stack to avoid recursion depth limits.
 */

type NestedArray<T> = Array<T | NestedArray<T>>;

class Flatten<T = unknown> {
  private readonly array: NestedArray<T>;
  constructor(array: NestedArray<T>) {
    this.array = array;
  }

  flatten(target: NestedArray<T> = this.array): T[] {
    return target.reduce<T[]>((acc, curr) => {
      if (Array.isArray(curr)) {
        acc.push(...this.flatten(curr));
      } else {
        acc.push(curr);
      }
      return acc;
    }, []);
  }
}

export function flatten<T>(input: any[]): T[] {
  const result: T[] = [];
  const stack = [...input];

  while (stack.length) {
    const value = stack.pop();
    if (Array.isArray(value)) {
      stack.push(...value);
    } else {
      result.push(value as T);
    }
  }

  return result.reverse();
}

function flattenV2<T>(array: NestedArray<T>): T[] {
  return array.reduce<T[]>((acc, curr) => {
    if (Array.isArray(curr)) {
      acc.push(...flattenV2(curr));
    } else {
      acc.push(curr);
    }
    return acc;
  }, []);
}

let result;
result = flatten([1, 2, 3]);
console.log('result 1 :', result);

result = flatten([
  [1, 2],
  [3, 4],
]);
console.log('result 2 :', result);

result = flatten([1, [2, [3, [4, [5]]]]]);
console.log('result 3 :', result);

const flatterner = new Flatten<number>([1, [2, [3, 4], 5], 6]);
result = flatterner.flatten();
console.log('class result :', result);

export default flatten;
