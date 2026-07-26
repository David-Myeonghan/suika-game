# 수박게임 · Suika

물리 기반 과일 머지 게임. 과일을 떨어뜨려 같은 것끼리 합치고, 통이 넘치면 끝. Vanilla JS + Canvas, 빌드/의존성 없음.

- 상단에서 과일을 좌우로 움직여 떨어뜨림 → 같은 과일 두 개가 닿으면 한 단계 큰 과일로 합체.
- 체리 → … → 수박(11단계). 통 상단 경고선을 넘으면 게임오버.
- 최고점수 저장·도전.

## 로컬 실행

```bash
nvm use          # .nvmrc → Node 20
npm run serve
```

## 테스트

```bash
npm test         # Node 20 내장 test runner
```

## 배포 (라이브)

**플레이: https://david-myeonghan.github.io/suika-game/**

GitHub Pages(main/root). `git push`하면 자동 갱신.

## 티스토리 임베드

HTML 편집 모드에서:

```html
<iframe src="https://david-myeonghan.github.io/suika-game/"
        width="400" height="600"
        style="border:0;max-width:100%;aspect-ratio:2/3" loading="lazy"></iframe>
```

## 문서

- 설계: [docs/design.md](docs/design.md)
- 구현 플랜: [docs/plan.md](docs/plan.md)
- 발전 계획: [docs/roadmap.md](docs/roadmap.md)
