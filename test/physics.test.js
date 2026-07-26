import { test } from 'node:test';
import assert from 'node:assert/strict';
import { integrateFruit, resolveWall, resolvePair, stepPhysics } from '../src/physics.js';

// gravity*dt²=1, damping=1 로 맞춘 테스트용 cfg (삼각수열 검증)
const cfgUnit = { gravity: 3600, maxVelocity: 1e9, damping: 1, restitution: 0.2,
  wall: { left: 0, right: 400, floor: 600 }, iterations: 8 };
const DT = 1 / 60; // gravity*dt² = 3600/3600 = 1

function fruit(id, x, y, r, { px, py } = {}) {
  return { id, tier: 1, x, y, px: px ?? x, py: py ?? y, r };
}

test('Verlet integrate: rest under gravity gives triangular y (1,3,6)', () => {
  let f = fruit(1, 100, 0, 10); // at rest
  f = integrateFruit(f, cfgUnit, DT); assert.ok(Math.abs(f.y - 1) < 1e-9);
  f = integrateFruit(f, cfgUnit, DT); assert.ok(Math.abs(f.y - 3) < 1e-9);
  f = integrateFruit(f, cfgUnit, DT); assert.ok(Math.abs(f.y - 6) < 1e-9);
});

test('velocity cap prevents tunneling', () => {
  const cfg = { ...cfgUnit, maxVelocity: 10, gravity: 0 };
  let f = fruit(1, 100, 100, 10, { px: 0, py: 100 }); // vx=100
  f = integrateFruit(f, cfg, DT);
  const vx = f.x - f.px;
  assert.ok(vx <= 10 + 1e-9, `vx=${vx} should be capped to 10`);
});

test('resolveWall clamps inside bounds and reflects', () => {
  const left = resolveWall(fruit(1, 2, 300, 10, { px: 8 }), cfgUnit); // x-r<0
  assert.equal(left.x, 10);
  assert.ok(left.x - left.px !== 0); // velocity changed (reflected)
  const floor = resolveWall(fruit(1, 200, 595, 10, { py: 585 }), cfgUnit); // y+r>600
  assert.equal(floor.y, 590);
  const inside = resolveWall(fruit(1, 200, 300, 10), cfgUnit);
  assert.deepEqual({ x: inside.x, y: inside.y }, { x: 200, y: 300 });
});

test('resolvePair separates overlapping circles to exactly r1+r2', () => {
  const { a, b } = resolvePair(fruit(1, 100, 100, 20), fruit(2, 110, 100, 20)); // overlap 30
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  assert.ok(Math.abs(d - 40) < 1e-9, `dist ${d} should be 40`);
});

test('resolvePair leaves apart circles unchanged', () => {
  const A = fruit(1, 100, 100, 10), B = fruit(2, 200, 100, 10);
  const { a, b } = resolvePair(A, B);
  assert.equal(a.x, 100); assert.equal(b.x, 200);
});

test('resolvePair on exact overlap separates deterministically along +x', () => {
  const { a, b } = resolvePair(fruit(1, 100, 100, 10), fruit(2, 100, 100, 10));
  assert.ok(b.x > a.x);
  assert.equal(a.y, 100); assert.equal(b.y, 100);
});

test('single fruit falls and rests on floor within bounds', () => {
  const cfg = { gravity: 2000, maxVelocity: 10, damping: 0.99, restitution: 0.2,
    wall: { left: 0, right: 400, floor: 600 }, iterations: 8 };
  let arr = [fruit(1, 200, 100, 20)];
  for (let i = 0; i < 600; i++) arr = stepPhysics(arr, cfg, 1 / 60);
  assert.ok(Math.abs(arr[0].y - (600 - 20)) < 1, `rests near floor, y=${arr[0].y}`);
  assert.ok(arr[0].x >= 20 && arr[0].x <= 380);
});

test('stack of 3 converges without overlap or jitter', () => {
  const cfg = { gravity: 2000, maxVelocity: 10, damping: 0.99, restitution: 0.2,
    wall: { left: 0, right: 400, floor: 600 }, iterations: 8 };
  let arr = [fruit(1, 200, 300, 20), fruit(2, 205, 250, 20), fruit(3, 198, 200, 20)];
  for (let i = 0; i < 800; i++) arr = stepPhysics(arr, cfg, 1 / 60);
  const before = arr.map((f) => ({ x: f.x, y: f.y }));
  for (let i = 0; i < 5; i++) arr = stepPhysics(arr, cfg, 1 / 60);
  // 수렴: 5스텝 후 위치 변화 미미
  for (let i = 0; i < 3; i++) {
    assert.ok(Math.abs(arr[i].x - before[i].x) < 0.5, `jitter x ${i}`);
    assert.ok(Math.abs(arr[i].y - before[i].y) < 0.5, `jitter y ${i}`);
  }
  // 겹침 없음
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
    const d = Math.hypot(arr[j].x - arr[i].x, arr[j].y - arr[i].y);
    assert.ok(d >= 40 - 1, `overlap ${i},${j}: d=${d}`);
  }
});

test('stepPhysics is deterministic', () => {
  const cfg = { gravity: 2000, maxVelocity: 10, damping: 0.99, restitution: 0.2,
    wall: { left: 0, right: 400, floor: 600 }, iterations: 8 };
  const run = () => { let a = [fruit(1, 200, 100, 20), fruit(2, 210, 150, 20)]; for (let i = 0; i < 100; i++) a = stepPhysics(a, cfg, 1 / 60); return JSON.stringify(a); };
  assert.equal(run(), run());
});
