# 수박게임 — 구현 플랜 (실행 기록)

TDD·태스크당 1커밋. 순수 모듈 `node:test`, 어댑터/통합 Playwright E2E. idle-brick-breaker 스캐폴딩 재사용.

## Global Constraints

- Vanilla JS ES 모듈, 빌드/의존성 0, Node 20(`.nvmrc` 20.20.2), `node:test`.
- Canvas, 가상 400×600. 저장 KEY `suika-game-save`, best만.
- `Math.random`은 main.js에서만(시드), sim은 주입 RNG로 결정론.

## Tasks (구현=커밋 순서)

- T0 scaffold(loop.js+loop.test.js verbatim) · T1 config+tier표(4) · T2 rng(결정론) · T3 fruit 모델 · T4~T7 physics Verlet(적분·벽·원-원·stepPhysics, 스택 수렴 검증) · T8 detectMerges · T9 applyMerge · T10 drop · T11 overflow · T12 game 상태기계 · T13 persistence · T14 render · T15 input(toVirtual) · T16 main+`window.__suika` · T17 docs+배포.
- 총 49 node:test 그린.

## 실측 기록 (추측 금지 원칙)

- 물리: 원 쌓임엔 impulse가 지터/침투 → Verlet+반복 위치 보정 선택(검색 확인).
- 스택 안정성: 3단 스택이 M스텝 후 수렴(ε<0.5)·겹침없음을 단위테스트로 실측.
- 오버플로우: 정착 과일만 카운트(낙하 중 오탐 방지), grace 후만 종료.
- 트렌드: 2026 캐주얼 물리 머지가 최상위 → 이 게임 선택.
- Playwright 라이브 E2E: 낙하·머지(tier6까지·점수61)·스택·best 저장.

## Verification

- `npm test` 49 그린. Playwright 라이브(`window.__suika`)로 낙하/머지/스택/점수/저장 검증. 스크린샷으로 물리·렌더 확인.
