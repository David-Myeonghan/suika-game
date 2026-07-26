import { CONFIG, tierColor } from './config.js';

function circle(ctx, x, y, r, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

// 간단한 눈 (과일 캐릭터 느낌)
function eyes(ctx, x, y, r) {
  const ex = r * 0.34, ey = -r * 0.1, er = Math.max(2, r * 0.14);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - ex, y + ey, er, 0, Math.PI * 2); ctx.arc(x + ex, y + ey, er, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#232';
  ctx.beginPath(); ctx.arc(x - ex, y + ey, er * 0.5, 0, Math.PI * 2); ctx.arc(x + ex, y + ey, er * 0.5, 0, Math.PI * 2); ctx.fill();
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
  for (const f of state.fruits) {
    circle(ctx, f.x, f.y, f.r, tierColor(f.tier), 'rgba(0,0,0,0.25)');
    if (f.r >= 14) eyes(ctx, f.x, f.y, f.r);
  }

  // 현재 낙하 대기 과일 (상단, 반투명 가이드 라인)
  if (state.status === 'playing') {
    const t = state.drop.currentTier;
    const r = CONFIG.tiers[t - 1].r;
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.moveTo(state.drop.x, CONFIG.dropY); ctx.lineTo(state.drop.x, virtualH); ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, state.drop.x, CONFIG.dropY, r, tierColor(t), 'rgba(0,0,0,0.25)');
    if (r >= 14) eyes(ctx, state.drop.x, CONFIG.dropY, r);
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
