import { makeFruit } from './fruit.js';
import { tierScore } from './config.js';

// 합칠 쌍 목록 반환. 같은 tier, tier<maxTier, 접촉(tolerance 내), 한 틱에 한 몸당 한 번만.
export function detectMerges(fruits, cfg) {
  const consumed = new Set();
  const pairs = [];
  for (let i = 0; i < fruits.length; i++) {
    for (let j = i + 1; j < fruits.length; j++) {
      const a = fruits[i], b = fruits[j];
      if (a.tier !== b.tier || a.tier >= cfg.maxTier) continue; // 수박은 종점
      if (consumed.has(a.id) || consumed.has(b.id)) continue;
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      if (dist <= a.r + b.r + cfg.mergeTolerance) {
        pairs.push({ aId: a.id, bId: b.id });
        consumed.add(a.id); consumed.add(b.id);
      }
    }
  }
  return pairs;
}

// 두 원본 제거 + tier+1 과일 하나를 중점에 생성(v≈0), tierScore(newTier) 획득.
export function applyMerge(fruits, pairs, cfg, nextId) {
  const consumed = new Set(pairs.flatMap((p) => [p.aId, p.bId]));
  const survivors = fruits.filter((f) => !consumed.has(f.id));
  let id = nextId;
  let scoreDelta = 0;
  const created = [];
  for (const p of pairs) {
    const a = fruits.find((f) => f.id === p.aId);
    const b = fruits.find((f) => f.id === p.bId);
    const newTier = a.tier + 1;
    created.push(makeFruit(id++, newTier, (a.x + b.x) / 2, (a.y + b.y) / 2, cfg));
    scoreDelta += tierScore(newTier);
  }
  return { fruits: [...survivors, ...created], scoreDelta, nextId: id };
}
