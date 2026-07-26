import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampDropX, moveDrop, tickDropCooldown, canDrop, performDrop } from '../src/drop.js';
import { CONFIG, tierRadius } from '../src/config.js';
import { createRng } from '../src/rng.js';

test('clampDropX keeps fruit inside walls by radius', () => {
  const r = tierRadius(1);
  assert.equal(clampDropX(-100, 1, CONFIG), CONFIG.wall.left + r);
  assert.equal(clampDropX(9999, 1, CONFIG), CONFIG.wall.right - r);
  assert.equal(clampDropX(200, 1, CONFIG), 200);
});

test('tickDropCooldown floors at zero; canDrop reflects it', () => {
  const d = { cooldownTimer: 0.1 };
  assert.equal(tickDropCooldown(d, 0.5).cooldownTimer, 0);
  assert.equal(canDrop({ cooldownTimer: 0.2 }), false);
  assert.equal(canDrop({ cooldownTimer: 0 }), true);
});

test('performDrop blocked during cooldown', () => {
  const drop = { currentTier: 1, nextTier: 2, x: 200, cooldownTimer: 0.3 };
  const res = performDrop(drop, CONFIG, createRng(1), 1);
  assert.equal(res.body, null);
});

test('performDrop spawns body, advances tiers, arms cooldown', () => {
  const rng = createRng(7);
  const drop = { currentTier: 3, nextTier: 4, x: 150, cooldownTimer: 0 };
  const res = performDrop(drop, CONFIG, rng, 5);
  assert.equal(res.body.tier, 3);
  assert.equal(res.body.y, CONFIG.dropY);
  assert.equal(res.body.id, 5);
  assert.equal(res.nextId, 6);
  assert.equal(res.drop.currentTier, 4); // current←next
  assert.ok(CONFIG.spawnTiers.includes(res.drop.nextTier));
  assert.equal(res.drop.cooldownTimer, CONFIG.dropCooldown);
});

test('moveDrop clamps x by current tier radius', () => {
  const d = moveDrop({ currentTier: 5, x: 0 }, -50, CONFIG);
  assert.equal(d.x, CONFIG.wall.left + tierRadius(5));
});
