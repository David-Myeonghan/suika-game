import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toVirtual } from '../src/input.js';

test('toVirtual maps under CSS scaling', () => {
  // 캔버스가 2배 표시(800x1200), 클릭 (400,600) → 가상 (200,300)
  const rect = { left: 0, top: 0, width: 800, height: 1200 };
  assert.deepEqual(toVirtual(400, 600, rect, 400, 600), { x: 200, y: 300 });
});

test('toVirtual accounts for offset', () => {
  const rect = { left: 50, top: 20, width: 400, height: 600 };
  assert.deepEqual(toVirtual(50, 20, rect, 400, 600), { x: 0, y: 0 });
});
