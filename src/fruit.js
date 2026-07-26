import { tierRadius } from './config.js';

// 과일 = { id, tier, x, y, px, py, r, sleeping }. 속도는 암묵적 v=(x-px, y-py) (px/STEP).
export function makeFruit(id, tier, x, y, cfg, { vx = 0, vy = 0 } = {}) {
  return { id, tier, x, y, px: x - vx, py: y - vy, r: tierRadius(tier), sleeping: false };
}

export function velocityOf(f) {
  return { vx: f.x - f.px, vy: f.y - f.py };
}

export function speedOf(f) {
  const v = velocityOf(f);
  return Math.hypot(v.vx, v.vy);
}
