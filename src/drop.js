import { makeFruit } from './fruit.js';
import { tierRadius } from './config.js';
import { pickDropTier } from './rng.js';

// drop = { currentTier, nextTier, x, cooldownTimer }
export function clampDropX(x, tier, cfg) {
  const r = tierRadius(tier);
  return Math.max(cfg.wall.left + r, Math.min(cfg.wall.right - r, x));
}

export function moveDrop(drop, x, cfg) {
  return { ...drop, x: clampDropX(x, drop.currentTier, cfg) };
}

export function tickDropCooldown(drop, dt) {
  return { ...drop, cooldownTimer: Math.max(0, drop.cooldownTimer - dt) };
}

export function canDrop(drop) {
  return drop.cooldownTimer <= 0;
}

// 낙하: (x, dropY)에 currentTier 과일 스폰(v=0); current←next, 새 next 굴림, 쿨다운 무장.
export function performDrop(drop, cfg, rng, nextId) {
  if (!canDrop(drop)) return { drop, body: null, nextId };
  const body = makeFruit(nextId, drop.currentTier, drop.x, cfg.dropY, cfg);
  const newDrop = {
    currentTier: drop.nextTier,
    nextTier: pickDropTier(rng, cfg),
    x: clampDropX(drop.x, drop.nextTier, cfg),
    cooldownTimer: cfg.dropCooldown,
  };
  return { drop: newDrop, body, nextId: nextId + 1 };
}
