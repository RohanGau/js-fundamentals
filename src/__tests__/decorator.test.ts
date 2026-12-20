import { describe, expect, it, vi } from 'vitest';
import { decorateMethod, withBefore, withLogging } from '../patterns/decorator.js';

class Button {
  constructor(readonly label: string) {}
  click(suffix = '') {
    return `${this.label} clicked${suffix}`;
  }
}

describe('decorator', () => {
  it('withBefore runs first, forwards args/this/return', () => {
    const order: string[] = [];
    const obj = {
      n: 2,
      f: withBefore(
        function (this: { n: number }, x: number) {
          order.push('fn');
          return this.n * x;
        },
        () => order.push('before')
      ),
    };
    expect(obj.f(5)).toBe(10);
    expect(order).toEqual(['before', 'fn']);
  });
  it('withLogging logs call and result', () => {
    const sink = vi.fn();
    expect(withLogging((a: number, b: number) => a + b, sink, 'add')(1, 2)).toBe(3);
    expect(sink.mock.calls.flat()).toEqual(['add(1, 2)', 'add -> 3']);
  });
  it('decorateMethod does not mutate the original and keeps the prototype', () => {
    const plain = new Button('Go');
    const spy = vi.fn();
    const deco = decorateMethod(plain, 'click', (orig) => (...a: any[]) => {
      spy();
      return orig(...a);
    });
    expect(deco.click('!')).toBe('Go clicked!');
    expect(spy).toHaveBeenCalledTimes(1);
    plain.click();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(deco).toBeInstanceOf(Button);
  });
  it('decorators stack', () => {
    const order: string[] = [];
    let b = new Button('X');
    b = decorateMethod(b, 'click', (o) => () => (order.push('a'), o()));
    b = decorateMethod(b, 'click', (o) => () => (order.push('b'), o()));
    b.click();
    expect(order).toEqual(['b', 'a']);
  });
});
