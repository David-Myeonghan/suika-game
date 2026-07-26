// Verlet(위치 기반) 물리 + 반복 위치 보정. 원 쌓임 안정성 위해 impulse 아님.
// 과일 = {id,tier,x,y,px,py,r}. 속도는 암묵적 v=(x-px, y-py).

function clampVelocity(vx, vy, max) {
  const s = Math.hypot(vx, vy);
  if (s <= max || s === 0) return { vx, vy };
  const k = max / s;
  return { vx: vx * k, vy: vy * k };
}

// Verlet 적분 1스텝: x'=x+clamp(v)*damping; y'=+gravity*dt²; px'=x(이전).
export function integrateFruit(f, cfg, dt) {
  const raw = clampVelocity(f.x - f.px, f.y - f.py, cfg.maxVelocity);
  const nx = f.x + raw.vx * cfg.damping;
  const ny = f.y + raw.vy * cfg.damping + cfg.gravity * dt * dt;
  return { ...f, px: f.x, py: f.y, x: nx, y: ny };
}

// 벽/바닥 위치 클램프. 반발은 px로 인코딩(상단 개방 → 천장 없음).
export function resolveWall(f, cfg) {
  let { x, y, px, py, r } = f;
  if (x - r < cfg.wall.left) { const vx = x - px; x = cfg.wall.left + r; px = x + cfg.restitution * vx; }
  else if (x + r > cfg.wall.right) { const vx = x - px; x = cfg.wall.right - r; px = x + cfg.restitution * vx; }
  if (y + r > cfg.wall.floor) { const vy = y - py; y = cfg.wall.floor - r; py = y + cfg.restitution * vy; }
  return { ...f, x, y, px, py };
}

// 원-원 위치 보정(질량 동일): 침투 절반씩 법선 방향으로 밀어냄. px 안 건드림.
export function resolvePair(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  let dist = Math.hypot(dx, dy);
  const minDist = a.r + b.r;
  if (dist >= minDist) return { a, b };
  let nx, ny;
  if (dist === 0) { nx = 1; ny = 0; } // 정확히 겹침 → 결정론적으로 +x 분리
  else { nx = dx / dist; ny = dy / dist; }
  const half = (minDist - dist) / 2;
  return {
    a: { ...a, x: a.x - nx * half, y: a.y - ny * half },
    b: { ...b, x: b.x + nx * half, y: b.y + ny * half },
  };
}

// 한 스텝: 적분 1회 → 반복 위치 보정(벽 + 모든 쌍). 새 배열 반환(변이 국소화).
export function stepPhysics(fruits, cfg, dt, iterations = cfg.iterations) {
  let arr = fruits.map((f) => integrateFruit(f, cfg, dt));
  for (let k = 0; k < iterations; k++) {
    arr = arr.map((f) => resolveWall(f, cfg));
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const { a, b } = resolvePair(arr[i], arr[j]);
        arr[i] = a; arr[j] = b;
      }
    }
  }
  return arr;
}
