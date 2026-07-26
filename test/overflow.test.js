import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSettledAboveLine, anyOverflow } from '../src/overflow.js';
import { CONFIG } from '../src/config.js';

// 경고선 y=80. 정착=속도<0.3.
function settled(y, r) { return { x: 200, y, px: 200, py: y, r }; } // v=0
function moving(y, r) { return { x: 200, y, px: 190, py: y, r }; } // vx=10

test('settled fruit poking above line is counted', () => {
  assert.equal(isSettledAboveLine(settled(90, 20), CONFIG), true); // y-r=70 < 80
});

test('fast fruit above line is NOT counted', () => {
  assert.equal(isSettledAboveLine(moving(90, 20), CONFIG), false);
});

test('settled fruit fully below line not counted', () => {
  assert.equal(isSettledAboveLine(settled(300, 20), CONFIG), false); // y-r=280
});

test('anyOverflow across list', () => {
  assert.equal(anyOverflow([settled(300, 20), settled(85, 20)], CONFIG), true);
  assert.equal(anyOverflow([settled(300, 20)], CONFIG), false);
  assert.equal(anyOverflow([], CONFIG), false);
});
