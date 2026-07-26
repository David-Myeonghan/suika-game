# 수박게임 — 설계 문서

- **작성일**: 2026-07-26
- **목적**: 물리 기반 과일 머지 토이. 티스토리 iframe 임베드. "한 판 더" 중독성 + 최고점수.
- **상태**: MVP 구현 완료

## 1. 개요

과일을 떨어뜨려 같은 것끼리 합쳐 더 큰 과일로(체리1 → 수박11), 통 상단 경고선을 넘으면 게임오버. 2026 캐주얼 트렌드(물리 머지)에 정렬. Vanilla JS + Canvas, 빌드/의존성 0, Node 20 `node:test`. idle-brick-breaker 스택 재사용.

## 2. 게임 규칙

- 가상 400×600(2:3). 통은 좌/우/바닥 벽, 상단 개방.
- 상단에서 과일을 좌우 이동(벽 클램프) → 탭/릴리즈로 낙하, 낙하 후 쿨다운(0.5s), 다음 과일 미리보기. 스폰 단계 1~5 랜덤(주입 RNG).
- 같은 단계 두 과일이 닿으면 tier+1로 합체(중점, 점수 획득). 수박은 종점.
- 게임오버: 정착(저속) 과일이 경고선(y=80) 위에 2초(grace) 넘게 있으면 종료.
- 점수 = 합체 누적. 최고점 저장·공유.

## 3. 아키텍처

**엔진은 DOM/네트워크를 모른다.** 순수 sim + Canvas 어댑터. `Math.random`은 main에서만(시드), 나머지는 주입 RNG → 전 sim 결정론·단위테스트 가능.

| 계층 | 모듈 | 책임 |
|---|---|---|
| 순수 | `config.js` | CONFIG + 11단계 표 + tier 헬퍼 |
| 순수 | `rng.js` | mulberry32 결정론 RNG + 드롭 tier |
| 순수 | `fruit.js` | 과일 모델(암묵 속도) |
| 순수 | `physics.js` | Verlet 적분 + 벽/원-원 위치 보정 + stepPhysics |
| 순수 | `merge.js` | 같은tier 감지(중복없음) + 합체(tier+1 중점·점수) |
| 순수 | `drop.js` | 이동/클램프/쿨다운/낙하 스폰 |
| 순수 | `overflow.js` | 정착 과일 경고선 판정 |
| 순수 | `game.js` | 상태기계 tick/move/drop/overflow |
| 순수 | `persistence.js` | best만 저장 |
| 어댑터 | `loop.js`(verbatim), `render.js`, `input.js`, `main.js` | 루프/그리기/입력/조립 |

## 4. 물리 (Verlet + 반복 위치 보정)

- 원 쌓임엔 impulse가 지터/침투 → **Verlet(위치 기반) + iterative relaxation**(검색 확인).
- 과일 `{id,tier,x,y,px,py,r}`, 속도 암묵적 `v=(x-px,y-py)`.
- 적분: `x'=x+v*damping; y'=+gravity*dt²; px'=x`. 속도 상한(10<최소반경 12)으로 터널링 방지.
- 매 스텝 8회 반복: 벽/바닥 위치 클램프(반발은 px), 원-원은 침투 절반씩 법선으로 밀어냄. 위치 보정은 px 안 건드림.
- 결정론: 고정 STEP·고정 반복·주입 RNG.

## 5. 정밀 규칙

- **머지 중복 방지**: stepPhysics 후 detectMerges가 consumed Set으로 한 번 스캔 → 클러스터당 틱마다 한 쌍만, 체인은 다음 틱으로.
- **오버플로우 오탐 방지**: 정착(속도<threshold) 과일이 경고선 위일 때만 카운트.

## 6. 저장/배포

`createPersistence(storage)`(주입+메모리 폴백), KEY `suika-game-save`, best만. GitHub Pages(main/root) + 티스토리 iframe(400×600).

## 7. 테스트

- 순수 모듈 `node:test` 47 케이스: Verlet 삼각수열, 원 정확 분리, 3단 스택 수렴·겹침없음·지터없음·결정론, 같은tier만 머지·수박종점·3개중 한쌍, applyMerge 중점·점수, 오버플로우 grace, 저장 라운드트립.
- Playwright E2E(라이브, `window.__suika`): 로드·낙하·머지·스택·점수·best 저장.

## 8. 확장 포인트

합체 파티클·사운드·콤보, Supabase 하이스코어 리더보드, Next.js 이식, 수박2개 팝 변형(cfg), 공간분할 broad-phase(성능).
