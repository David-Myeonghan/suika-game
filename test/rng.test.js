import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng, pickDropTier } from '../src/rng.js';
import { CONFIG } from '../src/config.js';

test('same seed → identical sequence', () => {
  const a = createRng(42), b = createRng(42);
  for (let i = 0; i < 20; i++) assert.equal(a(), b());
});

test('different seeds differ', () => {
  const a = createRng(1), b = createRng(2);
  assert.notEqual(a(), b());
});

test('rng values in [0,1)', () => {
  const r = createRng(7);
  for (let i = 0; i < 50; i++) { const v = r(); assert.ok(v >= 0 && v < 1); }
});

test('pickDropTier always in spawnTiers, deterministic', () => {
  const r1 = createRng(99), r2 = createRng(99);
  for (let i = 0; i < 30; i++) {
    const t = pickDropTier(r1, CONFIG);
    assert.ok(CONFIG.spawnTiers.includes(t));
    assert.equal(t, pickDropTier(r2, CONFIG));
  }
});
