import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Config, singleton } from '../patterns/singleton.js';

beforeEach(() => Config.reset());

describe('Config singleton', () => {
  it('returns the same instance and shares state', () => {
    Config.getInstance().set('a', 1);
    expect(Config.getInstance()).toBe(Config.getInstance());
    expect(Config.getInstance().get('a')).toBe(1);
  });
  it('reset yields a fresh instance', () => {
    const a = Config.getInstance();
    Config.reset();
    expect(Config.getInstance()).not.toBe(a);
  });
});

describe('singleton()', () => {
  it('runs the factory once', () => {
    const create = vi.fn(() => ({}));
    const get = singleton(create);
    expect(get()).toBe(get());
    expect(create).toHaveBeenCalledTimes(1);
  });
  it('caches falsy results too', () => {
    const create = vi.fn(() => 0);
    const get = singleton(create);
    get();
    get();
    expect(create).toHaveBeenCalledTimes(1);
  });
});
