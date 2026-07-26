import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toSaveData, parseSave, createPersistence, SAVE_VERSION } from '../src/persistence.js';

test('toSaveData keeps best, stamps version/updatedAt', () => {
  const sd = toSaveData({ best: 340 }, 1000);
  assert.equal(sd.version, SAVE_VERSION);
  assert.equal(sd.best, 340);
  assert.equal(sd.updatedAt, 1000);
});

test('parseSave null on garbage / version mismatch, round-trips valid', () => {
  assert.equal(parseSave('nope'), null);
  assert.equal(parseSave(JSON.stringify({ version: 999 })), null);
  assert.equal(parseSave(JSON.stringify(toSaveData({ best: 7 }, 1))).best, 7);
});

test('injected storage round-trips; memory fallback on throw; null when empty', async () => {
  const mem = {};
  const storage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = v; } };
  const p = createPersistence(storage);
  await p.save(toSaveData({ best: 88 }, 1));
  assert.equal((await p.load()).best, 88);

  const bad = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
  const p2 = createPersistence(bad);
  await p2.save(toSaveData({ best: 88 }, 1));
  assert.equal((await p2.load()).best, 88);

  const p3 = createPersistence({ getItem: () => null, setItem: () => {} });
  assert.equal(await p3.load(), null);
});
