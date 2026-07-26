import { CONFIG } from './config.js';
import { restartButton } from './render.js';

// 클라이언트 좌표 → 가상 좌표 (CSS 스케일 보정). idle-brick-breaker와 동일.
export function toVirtual(clientX, clientY, rect, virtualW, virtualH) {
  const x = ((clientX - rect.left) / rect.width) * virtualW;
  const y = ((clientY - rect.top) / rect.height) * virtualH;
  return { x, y };
}

export function inRect(pos, b) {
  return pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h;
}

// pointermove → 이동, pointerup → 낙하(게임오버면 재시작).
// handlers = { onMove(x), onDrop(), onRestart(), isOver() }
export function attachInput(canvas, handlers) {
  const pos = (e) => {
    const rect = canvas.getBoundingClientRect();
    return toVirtual(e.clientX, e.clientY, rect, CONFIG.virtualW, CONFIG.virtualH);
  };
  let downOnButton = false;

  canvas.addEventListener('pointermove', (e) => {
    if (handlers.isOver() || downOnButton) return;
    handlers.onMove(pos(e).x);
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    downOnButton = inRect(pos(e), restartButton());
    if (downOnButton || handlers.isOver()) return;
    handlers.onMove(pos(e).x); // 탭 위치로 먼저 이동
  });
  canvas.addEventListener('pointerup', (e) => {
    e.preventDefault();
    // 재시작 버튼은 어떤 상태에서든 최우선
    if (inRect(pos(e), restartButton())) { handlers.onRestart(); downOnButton = false; return; }
    downOnButton = false;
    if (handlers.isOver()) { handlers.onRestart(); return; }
    handlers.onDrop();
  });
}
