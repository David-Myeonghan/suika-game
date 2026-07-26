import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState, tick, applyMove, applyDrop, restart, serialize } from '../src/game.js';
import { CONFIG } from '../src/config.js';
import { createRng } from '../src/rng.js';

const STEP = 1 / 60;

test('freshState defaults', () => {
  const s = freshState(createRng(1));
  assert.equal(s.status, 'playing');
  assert.equal(s.score, 0);
  assert.equal(s.fruits.length, 0);
  assert.ok(CONFIG.spawnTiers.includes(s.drop.currentTier));
});

test('applyDrop adds a fruit and blocks a second during cooldown', () => {
  let s = freshState(createRng(1));
  s = applyDrop(s);
  assert.equal(s.fruits.length, 1);
  s = applyDrop(s); // cooldown active
  assert.equal(s.fruits.length, 1);
});

test('two aligned same-tier drops merge → net one fruit, score up', () => {
  // 강제로 같은 tier 두 과일을 겹쳐 배치 후 tick → 머지
  let s = freshState(createRng(1));
  s = { ...s, fruits: [
    { id: 1, tier: 2, x: 200, y: 300, px: 200, py: 300, r: 16 },
    { id: 2, tier: 2, x: 216, y: 300, px: 216, py: 300, r: 16 },
  ], nextId: 3 };
  const before = s.fruits.length;
  s = tick(s, STEP);
  assert.equal(s.fruits.length, before - 1); // 2→1
  assert.ok(s.score > 0);
  assert.equal(s.fruits[0].tier, 3);
});

test('overflow triggers game over only after grace', () => {
  // 중력 0 cfg로 정착 과일을 경고선 위에 고정 → grace 로직만 검증
  const cfg = { ...CONFIG, gravity: 0 };
  let s = freshState(createRng(1));
  s = { ...s, fruits: [{ id: 1, tier: 3, x: 200, y: 85, px: 200, py: 85, r: 21 }] };
  // grace(2s) 직전까지는 playing
  for (let i = 0; i < 60 * 2 - 2; i++) s = tick(s, STEP, cfg);
  assert.equal(s.status, 'playing');
  // grace 초과
  for (let i = 0; i < 10; i++) s = tick(s, STEP, cfg);
  assert.equal(s.status, 'over');
});

test('over state ignores tick and drop', () => {
  let s = { ...freshState(createRng(1)), status: 'over' };
  assert.equal(tick(s, STEP), s);
  assert.equal(applyDrop(s), s);
});

test('restart keeps best, resets score/fruits', () => {
  let s = freshState(createRng(1), 500);
  s = { ...s, score: 120, fruits: [{ id: 1 }] };
  const r = restart(s);
  assert.equal(r.best, 500);
  assert.equal(r.score, 0);
  assert.equal(r.fruits.length, 0);
});

test('applyMove clamps drop x; serialize returns best only', () => {
  let s = freshState(createRng(1));
  s = applyMove(s, -999);
  assert.ok(s.drop.x >= 0);
  assert.deepEqual(serialize({ best: 42 }), { best: 42 });
});
