# S-FLIP — Official Website (Korean)

**S-FLIP** 대표 **김사은(성취자)** 의 한국어 공식 홈페이지.
B2C 교육(성취자), B2B(S-FLIP SNS 팀장 구독), 프로덕트(HOOKPOD · WEB STUDIO) 세 축을 한 페이지에 담았다.

영문판은 `projects/sflip`의 이전 커밋(`b936662`)에 남아 있고, 국문 원본 카피의 출처는
`projects/saeun-hub/`(김사은 허브)이다.

## Structure

```
index.html          the whole page (sections 01–07), lang="ko"
favicon.svg         favicon
assets/style.css    dark editorial design system (grid lines, halo rings, serif display), layout,
                    responsive rules + a Korean typography layer at the end
assets/app.js       scroll reveal, count-up, hero pointer/scroll parallax, section spy rail,
                    spotlight cards, magnetic CTA, mobile drawer
assets/fonts/       Pretendard (variable) · Cormorant Garamond (Latin) · Noto Serif KR (subset Hangul)
assets/img/         proof screenshots and product shots
```

## Typography

- 라틴 문자와 숫자: **Cormorant Garamond**, 한글: **Noto Serif KR**(400/500/600) — `--serif` 스택에서
  문자 단위로 자동 분기하므로 `S-FLIP`, `1.34M` 같은 라틴 표기는 그대로 세리프 디스플레이로 남는다.
- 본문·라벨: **Pretendard**. 모노 라벨 스택에도 Pretendard를 넣어 한글이 시스템 폰트로 새지 않게 했다.
- 원화 금액처럼 숫자와 한글이 붙는 표기는 `--serif-ko`(Noto Serif KR 우선)로 통일해 `원`만 커 보이는
  현상을 없앴다.
- `Noto Serif KR`은 이 페이지에 등장하는 글자만 담은 서브셋(3 weight, 약 200KB)이라 로딩이 가볍다.
  문구를 크게 고쳐 새 글자가 생기면 서브셋을 다시 만들어야 한다(폴백: AppleMyungjo · Batang).
- 한글에는 이탤릭이 없으므로 강조는 기울임 대신 그라디언트·굵기로 처리했다(`font-style:normal`).

## Sections

1. Hero — 3줄 마스크 리빌 헤드라인, 헤일로 링 아트 + 실증 카드, 카운트업 지표, CTA 2개
2. 실적 — B2C 수강생 / B2B 워크숍 두 줄 무한 마퀴
3. 철학 — 잘 만든 콘텐츠가 팔리지 않는 이유 + 5단계 전환 시스템
4. 프로그램 — 입문 49,000원 · 1:1 350,000원 · 코호트(12월 28일) + B2B 패널
5. 프로덕트 — HOOKPOD · WEB STUDIO
6. 후기 — 수강생·참가자 메시지
7. 무료 자료 5편 + 문의(1:1 · B2B)

## Deploy

Static site, no build step. GitHub Pages serves the `main` branch root (`/`), and `.nojekyll`
keeps the `assets/` folder untouched by Jekyll.

Live at `https://achiever2520.github.io/sflip-main-page/` (remote `pages`).

## QA

At 1440×900 and 390×844 the page is checked for: HTTP 200, zero console errors, zero horizontal
overflow, every image loaded, no clipped text, no stray English UI copy, and working marquee,
reveal, count-up, section rail, magnetic button and mobile drawer behaviour.

## Copy rules

- 브랜드: **S-FLIP**, 대표 **김사은**, 개인 교육 브랜드 **성취자**. `SNS`, `B2B`, `AI`, 제품명은 그대로.
- 금액은 항상 명시 — `49,000원`, `180만 원`. 맨 `₩` 기호는 쓰지 않는다.
- B2B 성과는 **워크숍 참가자** 기준이고, 계정 아이디와 기업명은 공개하지 않는다.
- 개인 재산·매출 자랑은 넣지 않는다. 참가자가 화면으로 보여줄 수 있는 수치만 쓴다.
- 문체는 절제된 합니다체. 직역투("당신의 비즈니스를 위한 …")와 감탄형 카피는 쓰지 않는다.
