import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectMerges, applyMerge } from '../src/merge.js';
import { CONFIG, tierScore } from '../src/config.js';

function f(id, tier, x, y, r) { return { id, tier, x, y, px: x, py: y, r }; }

test('detectMerges finds same-tier overlap, not different tier', () => {
  const same = [f(1, 2, 100, 100, 16), f(2, 2, 120, 100, 16)]; // dist 20 <= 32+tol
  assert.equal(detectMerges(same, CONFIG).length, 1);
  const diff = [f(1, 2, 100, 100, 16), f(2, 3, 120, 100, 21)];
  assert.equal(detectMerges(diff, CONFIG).length, 0);
});

test('watermelon (max tier) does not merge', () => {
  const two = [f(1, 11, 100, 100, 100), f(2, 11, 150, 100, 100)];
  assert.equal(detectMerges(two, CONFIG).length, 0);
});

test('three same-tier touching → exactly one pair, ids disjoint, third untouched', () => {
  const three = [f(1, 1, 100, 100, 12), f(2, 1, 118, 100, 12), f(3, 1, 136, 100, 12)];
  const pairs = detectMerges(three, CONFIG);
  assert.equal(pairs.length, 1);
  const ids = [pairs[0].aId, pairs[0].bId];
  assert.equal(new Set(ids).size, 2);
});

test('applyMerge creates tier+1 at midpoint, removes originals, scores', () => {
  const fruits = [f(1, 2, 100, 100, 16), f(2, 2, 120, 100, 16)];
  const pairs = detectMerges(fruits, CONFIG);
  const res = applyMerge(fruits, pairs, CONFIG, 10);
  assert.equal(res.fruits.length, 1);
  const merged = res.fruits[0];
  assert.equal(merged.tier, 3);
  assert.equal(merged.x, 110); assert.equal(merged.y, 100);
  assert.equal(merged.id, 10);
  assert.equal(res.nextId, 11);
  assert.equal(res.scoreDelta, tierScore(3));
  // 새 과일 속도 ~0
  assert.equal(merged.x - merged.px, 0);
});

test('applyMerge handles multiple independent pairs', () => {
  const fruits = [f(1, 1, 50, 100, 12), f(2, 1, 68, 100, 12), f(3, 2, 200, 100, 16), f(4, 2, 220, 100, 16)];
  const pairs = detectMerges(fruits, CONFIG);
  assert.equal(pairs.length, 2);
  const res = applyMerge(fruits, pairs, CONFIG, 5);
  assert.equal(res.fruits.length, 2);
  assert.deepEqual(res.fruits.map((x) => x.tier).sort(), [2, 3]);
});
