import { defineDemo } from '@pg/demo';
import { deepClone } from './deepClone.js';

class Animal {
  constructor(public name: string) {}
  speak() {
    return `${this.name} roars`;
  }
}

export default defineDemo({
  title: 'deepClone — the four edge cases the essay above describes',
  cases: [
    {
      label: 'shallow copy vs deep clone',
      note: 'Spread shares the nested object; deepClone does not.',
      run: () => {
        const src = { nested: { x: 1 } };
        const shallow = { ...src };
        const deep = deepClone(src);
        shallow.nested.x = 99;
        return {
          'src.nested.x after mutating shallow': src.nested.x,
          'deep.nested.x': deep.nested.x,
        };
      },
    },
    {
      label: 'circular reference — the WeakMap cache earns its keep',
      note: "JSON.stringify throws here. The clone's self-pointer targets the CLONE.",
      run: () => {
        const a: Record<string, unknown> = { name: 'root' };
        a.self = a;
        const out = deepClone(a);
        return {
          clone: out,
          'out.self === out': out.self === out,
          'out.self === a': out.self === a,
        };
      },
    },
    {
      label: 'prototype chain is preserved',
      run: () => {
        const out = deepClone(new Animal('rex'));
        return { instanceOfAnimal: out instanceof Animal, speak: out.speak() };
      },
    },
    {
      label: 'Symbol keys and live accessors survive',
      note: 'Object.keys would miss the Symbol; a naive copy would freeze the getter into a value.',
      run: () => {
        const ID = Symbol('id');
        const src = {
          [ID]: 42,
          _x: 2,
          get double() {
            return this._x * 2;
          },
        };
        const out = deepClone(src);
        out._x = 10;
        return {
          symbolValue: out[ID],
          doubleAfterSettingXTo10: out.double,
          descriptor: Object.getOwnPropertyDescriptor(out, 'double'),
        };
      },
    },
    {
      label: 'a shared (diamond) reference stays shared',
      run: () => {
        const shared = { n: 1 };
        const out = deepClone({ left: shared, right: shared });
        return {
          'left === right': out.left === out.right,
          'left === original': out.left === shared,
        };
      },
    },
  ],
});
