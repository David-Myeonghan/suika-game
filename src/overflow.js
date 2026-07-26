import { speedOf } from './fruit.js';

// 정착(저속) + 경고선 위일 때만 카운트 → 낙하 중 과일로 인한 오탐 방지.
export function isSettledAboveLine(f, cfg) {
  return speedOf(f) < cfg.sleepThreshold && (f.y - f.r) < cfg.overflowLineY;
}

export function anyOverflow(fruits, cfg) {
  return fruits.some((f) => isSettledAboveLine(f, cfg));
}
