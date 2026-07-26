import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeFruit, velocityOf, speedOf } from '../src/fruit.js';
import { CONFIG, tierRadius } from '../src/config.js';

test('makeFruit sets radius from tier, px/py from velocity', () => {
  const f = makeFruit(1, 3, 100, 50, CONFIG, { vx: 2, vy: -1 });
  assert.equal(f.r, tierRadius(3));
  assert.equal(f.px, 98);
  assert.equal(f.py, 51);
  assert.equal(f.tier, 3);
});

test('velocityOf zero when px=x', () => {
  const f = makeFruit(1, 1, 10, 10, CONFIG);
  assert.deepEqual(velocityOf(f), { vx: 0, vy: 0 });
});

test('speedOf is hypot of velocity', () => {
  const f = makeFruit(1, 1, 10, 10, CONFIG, { vx: 3, vy: 4 });
  assert.equal(speedOf(f), 5);
});
