import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, tierInfo, tierRadius, tierScore, tierColor } from '../src/config.js';

test('11 tiers, radii strictly increasing', () => {
  assert.equal(CONFIG.tiers.length, 11);
  for (let i = 1; i < CONFIG.tiers.length; i++) {
    assert.ok(CONFIG.tiers[i].r > CONFIG.tiers[i - 1].r, `tier ${i + 1} radius must exceed prev`);
  }
});

test('tier helpers match table', () => {
  assert.equal(tierRadius(1), CONFIG.tiers[0].r);
  assert.equal(tierScore(3), CONFIG.tiers[2].score);
  assert.equal(tierColor(11), CONFIG.tiers[10].color);
  assert.equal(tierInfo(5).name, 'orange');
});

test('watermelon fits inside container width', () => {
  assert.ok(2 * tierRadius(CONFIG.maxTier) < CONFIG.virtualW);
});

test('spawnTiers are low tiers within range', () => {
  for (const t of CONFIG.spawnTiers) assert.ok(t >= 1 && t <= 5);
});
