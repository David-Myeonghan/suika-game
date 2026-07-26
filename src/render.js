import { CONFIG, tierColor } from './config.js';

// 과일별 누적 회전각(구름 연출용, 시각 전용). id → angle.
const spin = new Map();

// 상단 중앙 재시작 버튼 (가상 좌표). input과 공유.
export function restartButton() {
  return { x: CONFIG.virtualW / 2 - 16, y: 6, w: 32, h: 22 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

// 과일이 커질수록 눈만 → 눈썹 → 볼+입 → 벌린 입/하이라이트 순으로 얼굴이 구체화.
function drawFace(ctx, x, y, r) {
  const ex = r * 0.34, ey = -r * 0.08;
  const er = Math.max(1.6, r * 0.15);

  // 눈썹 (r>=27부터)
  if (r >= 27) {
    ctx.strokeStyle = 'rgba(30,25,30,0.75)';
    ctx.lineWidth = Math.max(1.5, r * 0.05);
    ctx.lineCap = 'round';
    const bw = er * 1.1, by = ey - er * 1.7;
    ctx.beginPath();
    ctx.moveTo(x - ex - bw, y + by + er * 0.4); ctx.lineTo(x - ex + bw, y + by);
    ctx.moveTo(x + ex - bw, y + by); ctx.lineTo(x + ex + bw, y + by + er * 0.4);
    ctx.stroke();
  }

  // 볼 (r>=42부터)
  if (r >= 42) {
    ctx.fillStyle = 'rgba(255,120,140,0.35)';
    const cx = r * 0.5, cy = r * 0.22, cr = r * 0.13;
    ctx.beginPath(); ctx.arc(x - cx, y + cy, cr, 0, Math.PI * 2); ctx.arc(x + cx, y + cy, cr, 0, Math.PI * 2); ctx.fill();
  }

  // 눈 (흰자 + 검은자 + 반짝임은 r 클 때)
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - ex, y + ey, er, 0, Math.PI * 2); ctx.arc(x + ex, y + ey, er, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a2330';
  const pr = er * 0.55;
  ctx.beginPath(); ctx.arc(x - ex, y + ey, pr, 0, Math.PI * 2); ctx.arc(x + ex, y + ey, pr, 0, Math.PI * 2); ctx.fill();
  if (r >= 34) {
    ctx.fillStyle = '#fff';
    const hr = er * 0.22;
    ctx.beginPath(); ctx.arc(x - ex + pr * 0.4, y + ey - pr * 0.4, hr, 0, Math.PI * 2); ctx.arc(x + ex + pr * 0.4, y + ey - pr * 0.4, hr, 0, Math.PI * 2); ctx.fill();
  }

  // 입 (r>=42: 미소 / r>=63: 벌린 입 + 혀)
  if (r >= 63) {
    const my = y + r * 0.34, mw = r * 0.26, mh = r * 0.2;
    ctx.fillStyle = '#7a2b33';
    ctx.beginPath(); ctx.ellipse(x, my, mw, mh, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#ff6b81';
    ctx.beginPath(); ctx.ellipse(x, my + mh * 0.35, mw * 0.55, mh * 0.5, 0, 0, Math.PI); ctx.fill();
  } else if (r >= 42) {
    ctx.strokeStyle = 'rgba(30,25,30,0.8)';
    ctx.lineWidth = Math.max(1.5, r * 0.05);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y + r * 0.18, r * 0.26, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
}

export function render(ctx, state) {
  const { virtualW, virtualH, overflowLineY } = CONFIG;

  ctx.fillStyle = '#12101a';
  ctx.fillRect(0, 0, virtualW, virtualH);

  // 경고선 (점선)
  ctx.strokeStyle = 'rgba(242,118,138,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.moveTo(0, overflowLineY); ctx.lineTo(virtualW, overflowLineY); ctx.stroke();
  ctx.setLineDash([]);

  // 과일들
  const live = new Set();
  for (const f of state.fruits) {
    live.add(f.id);
    // 구름: 수평 이동량 / 반지름 만큼 회전각 누적 (dθ = dx/r). 시각 전용, sim 무영향.
    const vx = f.x - f.px;
    const ang = (spin.get(f.id) || 0) + vx / f.r;
    spin.set(f.id, ang);

    circle(ctx, f.x, f.y, f.r, tierColor(f.tier), 'rgba(0,0,0,0.28)');
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(ang);
    drawFace(ctx, 0, 0, f.r);
    ctx.restore();
  }
  // 사라진 과일의 회전 상태 정리
  for (const id of spin.keys()) if (!live.has(id)) spin.delete(id);

  // 현재 낙하 대기 과일 (상단, 반투명 가이드 라인)
  if (state.status === 'playing') {
    const t = state.drop.currentTier;
    const r = CONFIG.tiers[t - 1].r;
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.moveTo(state.drop.x, CONFIG.dropY); ctx.lineTo(state.drop.x, virtualH); ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, state.drop.x, CONFIG.dropY, r, tierColor(t), 'rgba(0,0,0,0.25)');
    drawFace(ctx, state.drop.x, CONFIG.dropY, r);
    ctx.globalAlpha = 1;
  }

  // HUD: 점수 / 최고 / 다음 과일
  ctx.fillStyle = '#e6ebff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.score}`, 12, 26);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#9aa3c0';
  ctx.fillText(`BEST ${state.best}`, 12, 44);

  // 다음 과일 미리보기 (우상단)
  ctx.fillStyle = '#9aa3c0';
  ctx.textAlign = 'right';
  ctx.font = '11px sans-serif';
  ctx.fillText('NEXT', virtualW - 12, 18);
  const nt = state.drop.nextTier;
  const nr = Math.min(16, CONFIG.tiers[nt - 1].r);
  circle(ctx, virtualW - 24, 40, nr, tierColor(nt), 'rgba(0,0,0,0.25)');

  // 재시작 버튼 (상단 중앙)
  const rb = restartButton();
  ctx.fillStyle = '#2a2540';
  ctx.strokeStyle = '#413a63'; ctx.lineWidth = 1;
  roundRect(ctx, rb.x, rb.y, rb.w, rb.h, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#cdd0ff';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('↻', rb.x + rb.w / 2, rb.y + 16);
  ctx.textAlign = 'left';

  // 게임오버 오버레이
  if (state.status === 'over') {
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(0, 0, virtualW, virtualH);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('게임 오버', virtualW / 2, virtualH / 2 - 30);
    ctx.font = '18px sans-serif';
    ctx.fillText(`점수 ${state.score}`, virtualW / 2, virtualH / 2 + 4);
    ctx.fillText(`최고 ${state.best}`, virtualW / 2, virtualH / 2 + 30);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#f2768a';
    ctx.fillText('탭하여 다시 시작', virtualW / 2, virtualH / 2 + 68);
    ctx.textAlign = 'left';
  }
}
