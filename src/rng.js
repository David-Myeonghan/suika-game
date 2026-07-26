// 결정론적 RNG (mulberry32). 주입해서 sim/테스트를 재현 가능하게.
export function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickDropTier(rng, cfg) {
  return cfg.spawnTiers[Math.floor(rng() * cfg.spawnTiers.length)];
}
