import { CONFIG } from './config.js';
import { createRng } from './rng.js';
import { freshState, tick, applyMove, applyDrop, restart } from './game.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { createLoop } from './loop.js';
import { createPersistence, toSaveData } from './persistence.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// 표시 크기만 뷰포트에 맞게 스케일. 내부 해상도(400x600) 고정.
function fit() {
  const margin = 8;
  const availW = window.innerWidth - margin * 2;
  const availH = window.innerHeight - margin * 2;
  const scale = Math.min(availW / CONFIG.virtualW, availH / CONFIG.virtualH);
  canvas.style.width = `${CONFIG.virtualW * scale}px`;
  canvas.style.height = `${CONFIG.virtualH * scale}px`;
}
window.addEventListener('resize', fit);
fit();

const storage = (() => {
  try { return window.localStorage; } catch { return { getItem: () => null, setItem: () => {} }; }
})();
const persistence = createPersistence(storage);

// 시드는 main에서만 Math.random으로 도출 (sim은 주입 RNG로 결정론 유지)
const seed = Math.floor(Math.random() * 2 ** 31) >>> 0;
let state = freshState(createRng(seed));

attachInput(canvas, {
  isOver: () => state.status === 'over',
  onMove: (x) => { state = applyMove(state, x); },
  onDrop: () => { state = applyDrop(state); save(); },
  onRestart: () => { state = restart(state); save(); },
});

const loop = createLoop({
  update: (dt) => { state = tick(state, dt); },
  render: () => render(ctx, state),
});

(async () => {
  const saved = await persistence.load();
  state = freshState(createRng(seed), saved ? saved.best : 0);
  loop.start();
})();

// 읽기전용 디버그 스냅샷 (E2E 검증용)
window.__suika = () => ({
  status: state.status,
  score: state.score,
  best: state.best,
  fruits: state.fruits.length,
  tiers: state.fruits.map((f) => f.tier),
  current: state.drop.currentTier,
  next: state.drop.nextTier,
  cooldown: state.drop.cooldownTimer,
});

function save() { persistence.save(toSaveData(state, Date.now())); }
setInterval(save, 5000);
window.addEventListener('beforeunload', save);
