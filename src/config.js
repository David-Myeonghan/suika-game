// 수박게임 밸런스 상수 + 과일 단계 표. 좌표·거리는 가상 px(400×600) 기준.
export const CONFIG = {
  virtualW: 400,
  virtualH: 600,
  wall: { left: 0, right: 400, floor: 600 }, // 통 경계(상단 개방)
  gravity: 2000, // px/s² (Verlet에서 gravity*dt²로 적용)
  damping: 0.99, // Verlet 속도 감쇠(에너지 감소 → 안정적 스택)
  restitution: 0.2, // 벽/바닥 반발(px로 인코딩)
  iterations: 8, // 스텝당 위치 보정 반복 횟수
  maxVelocity: 10, // 스텝당 암묵 속도 상한(최소반경 12보다 작음 → 터널링 방지)
  sleepThreshold: 0.3, // 이 속도 미만이면 '정착'으로 간주
  dropY: 40, // 상단 스폰 y
  dropCooldown: 0.5, // 낙하 간 쿨다운(초)
  overflowLineY: 80, // 경고선 y
  graceSeconds: 2.0, // 정착 과일이 경고선 위에 머무를 수 있는 시간
  mergeTolerance: 0.5, // 접촉 여유(닿은 과일 합체)
  maxTier: 11,
  spawnTiers: [1, 2, 3, 4, 5],
  // 색상환을 147°씩 도약 + 명도 번갈아 → 인접 단계가 항상 강하게 대비.
  tiers: [
    { tier: 1, name: 'cherry', r: 12, score: 1, color: '#ee2f2f' },
    { tier: 2, name: 'strawberry', r: 16, score: 3, color: '#77eead' },
    { tier: 3, name: 'grape', r: 21, score: 6, color: '#d537e6' },
    { tier: 4, name: 'dekopon', r: 27, score: 10, color: '#c6f471' },
    { tier: 5, name: 'orange', r: 34, score: 15, color: '#375ae6' },
    { tier: 6, name: 'apple', r: 42, score: 21, color: '#ee9577' },
    { tier: 7, name: 'pear', r: 52, score: 28, color: '#2feeb5' },
    { tier: 8, name: 'peach', r: 63, score: 36, color: '#ee77dc' },
    { tier: 9, name: 'pineapple', r: 75, score: 45, color: '#7de637' },
    { tier: 10, name: 'melon', r: 88, score: 55, color: '#7871f4' },
    { tier: 11, name: 'watermelon', r: 100, score: 66, color: '#e68f37' },
  ],
};

export function tierInfo(tier) { return CONFIG.tiers[tier - 1]; }
export function tierRadius(tier) { return tierInfo(tier).r; }
export function tierScore(tier) { return tierInfo(tier).score; }
export function tierColor(tier) { return tierInfo(tier).color; }
