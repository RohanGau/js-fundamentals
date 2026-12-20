import { describe, expect, it } from 'vitest';
import {
  ClassPerson,
  ConstructorPerson,
  createFromProto,
  factoryPerson,
  literalPerson,
  personProto,
  type PersonLike,
} from '../patterns/objectCreation.js';

const C = ConstructorPerson as unknown as new (a: string, b: string) => PersonLike;

describe('object creation', () => {
  it('all five produce the same info', () => {
    const all = [
      literalPerson,
      new C('Rohan', 'Kumar'),
      createFromProto('Rohan', 'Kumar'),
      factoryPerson('Rohan', 'Kumar'),
      new ClassPerson('Rohan', 'Kumar'),
    ];
    for (const p of all) expect(p.getInfo()).toBe('Rohan Kumar');
  });
  it('prototype-based styles share methods; factory copies them', () => {
    expect(new C('a', 'b').getInfo).toBe(new C('c', 'd').getInfo);
    expect(createFromProto('a', 'b').getInfo).toBe(createFromProto('c', 'd').getInfo);
    expect(new ClassPerson('a', 'b').getInfo).toBe(new ClassPerson('c', 'd').getInfo);
    expect(factoryPerson('a', 'b').getInfo).not.toBe(factoryPerson('c', 'd').getInfo);
  });
  it('Object.create links the prototype', () => {
    expect(Object.getPrototypeOf(createFromProto('a', 'b'))).toBe(personProto);
  });
  it('factory methods work detached (no this)', () => {
    const { getInfo } = factoryPerson('a', 'b');
    expect(getInfo()).toBe('a b');
  });
});
