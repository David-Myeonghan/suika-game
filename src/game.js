import { CONFIG } from './config.js';
import { pickDropTier } from './rng.js';
import { stepPhysics } from './physics.js';
import { detectMerges, applyMerge } from './merge.js';
import { moveDrop, tickDropCooldown, performDrop } from './drop.js';
import { anyOverflow } from './overflow.js';

export function freshState(rng, best = 0) {
  return {
    status: 'playing',
    timeSec: 0,
    score: 0,
    best,
    fruits: [],
    nextId: 1,
    overflowTimer: 0,
    rng,
    drop: {
      currentTier: pickDropTier(rng, CONFIG),
      nextTier: pickDropTier(rng, CONFIG),
      x: CONFIG.virtualW / 2,
      cooldownTimer: 0,
    },
  };
}

export function tick(state, dt, cfg = CONFIG) {
  if (state.status !== 'playing') return state;
  const drop = tickDropCooldown(state.drop, dt);
  let fruits = stepPhysics(state.fruits, cfg, dt);
  let { score, nextId } = state;
  const pairs = detectMerges(fruits, cfg);
  if (pairs.length) {
    const m = applyMerge(fruits, pairs, cfg, nextId);
    fruits = m.fruits; score += m.scoreDelta; nextId = m.nextId;
  }
  const best = Math.max(state.best, score);
  const overflowTimer = anyOverflow(fruits, cfg) ? state.overflowTimer + dt : 0;
  const status = overflowTimer > cfg.graceSeconds ? 'over' : 'playing';
  return { ...state, drop, fruits, score, best, nextId, overflowTimer, status, timeSec: state.timeSec + dt };
}

export function applyMove(state, virtualX, cfg = CONFIG) {
  return { ...state, drop: moveDrop(state.drop, virtualX, cfg) };
}

export function applyDrop(state, cfg = CONFIG) {
  if (state.status !== 'playing') return state;
  const { drop, body, nextId } = performDrop(state.drop, cfg, state.rng, state.nextId);
  if (!body) return { ...state, drop };
  return { ...state, drop, fruits: [...state.fruits, body], nextId };
}

export function restart(state) {
  return freshState(state.rng, state.best);
}

// 저장용: best만 (런타임 과일 미저장).
export function serialize(state) {
  return { best: state.best };
}
