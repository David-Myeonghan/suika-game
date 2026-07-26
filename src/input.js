import { CONFIG } from './config.js';

// 클라이언트 좌표 → 가상 좌표 (CSS 스케일 보정). idle-brick-breaker와 동일.
export function toVirtual(clientX, clientY, rect, virtualW, virtualH) {
  const x = ((clientX - rect.left) / rect.width) * virtualW;
  const y = ((clientY - rect.top) / rect.height) * virtualH;
  return { x, y };
}

// pointermove → 이동, pointerup → 낙하(게임오버면 재시작).
// handlers = { onMove(x), onDrop(), onRestart(), isOver() }
export function attachInput(canvas, handlers) {
  const posX = (e) => {
    const rect = canvas.getBoundingClientRect();
    return toVirtual(e.clientX, e.clientY, rect, CONFIG.virtualW, CONFIG.virtualH).x;
  };
  canvas.addEventListener('pointermove', (e) => {
    if (handlers.isOver()) return;
    handlers.onMove(posX(e));
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (handlers.isOver()) return;
    handlers.onMove(posX(e)); // 탭 위치로 먼저 이동
  });
  canvas.addEventListener('pointerup', (e) => {
    e.preventDefault();
    if (handlers.isOver()) { handlers.onRestart(); return; }
    handlers.onDrop();
  });
}
