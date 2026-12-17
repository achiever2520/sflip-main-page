# S-FLIP — Official Website (Korean)

**S-FLIP** 대표 **김사은(성취자)** 의 한국어 공식 홈페이지.
B2C 교육(성취자), B2B(S-FLIP SNS 팀장 구독), 프로덕트(HOOKPOD · WEB STUDIO) 세 축을 한 페이지에 담았다.

영문판은 `projects/sflip`의 이전 커밋(`b936662`)에 남아 있고, 국문 원본 카피의 출처는
`projects/saeun-hub/`(김사은 허브)이다.

## Structure

```
index.html          전체 페이지, lang="ko"
assets/style.css    디자인 전체 (밝은 면 + 어두운 "빛나는 커서" 구간)
assets/app.js       휴대폰 뒤집기, 회전하는 화면 링(WebGL), 실적 뷰어, 커서 문구, 모바일 메뉴
assets/fonts/       Pretendard (한글·본문) · Newsreader (영문 슬로건·숫자)
assets/img/         실적 화면과 제품 화면 (*-masked: 계정 아이디·얼굴을 가린 버전)
```

## Sections

1. Hero — "SNS can flip your life." + 뒤집히는 휴대폰과 회전하는 화면 링
2. 실적 — 수강생 / 기업 워크숍 탭, 숫자를 고르면 증거 화면이 뒤집혀 바뀜
3. 철학 — 잘 만든 콘텐츠가 팔리지 않는 이유 + 5단계 전환 시스템
4. 프로그램 — 입문 49,000원 · 1:1 350,000원 · 코호트(12월 28일) + B2B 패널
5. 프로덕트 — HOOKPOD · WEB STUDIO
6. 후기 — 수강생·참가자 메시지
7. 무료 자료 5편 + 문의(1:1 · B2B)

## Deploy

Static site, no build step. GitHub Pages serves the `main` branch root (`/`), and `.nojekyll`
keeps the `assets/` folder untouched by Jekyll.

Live at `https://achiever2520.github.io/sflip-main-page/` (remote `pages`).

## Copy rules

- 브랜드: **S-FLIP**, 대표 **김사은**, 개인 교육 브랜드 **성취자**. `SNS`, `B2B`, `AI`, 제품명은 그대로.
- 금액은 항상 명시 — `49,000원`, `180만 원`. 맨 `₩` 기호는 쓰지 않는다.
- B2B 성과는 **워크숍 참가자** 기준이고, 계정 아이디와 기업명은 공개하지 않는다.
- 개인 재산·매출 자랑은 넣지 않는다. 참가자가 화면으로 보여줄 수 있는 수치만 쓴다.
- 문체는 절제된 합니다체. 직역투("당신의 비즈니스를 위한 …")와 감탄형 카피는 쓰지 않는다.
