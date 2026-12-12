import { describe, expect, it } from 'vitest';
import { diffFields } from './diff.js';

describe('diffFields', () => {
  it('lista só o que mudou', () => {
    expect(diffFields({ name: 'A', price: 10, promo: undefined }, { name: 'A', price: 12, promo: null }, ['name', 'price', 'promo'])).toEqual([
      { field: 'price', before: 10, after: 12 },
    ]);
  });
});
