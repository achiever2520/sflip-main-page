# S-Flip — Official Website (English)

The English-language corporate site for **S-Flip**, founded by **Saeun Kim (Achiever)**.
One page covering the brand's three lines of work: B2C education (Achiever), B2B enablement
(S-Flip SNS Team Lead Subscription), and products (HOOKPOD · WEB STUDIO).

The Korean personal-brand hub it was translated from lives in `projects/saeun-hub/` and is kept
untouched as the source of truth for copy, figures and links.

## Structure

```
index.html          the whole page (sections 01–07)
favicon.svg         favicon
assets/style.css    dark editorial design system (grid lines, halo rings, serif display), layout, responsive rules
assets/app.js       scroll reveal, count-up, hero pointer/scroll parallax, section spy rail, spotlight cards, magnetic CTA, mobile drawer
assets/fonts/       Pretendard (variable) + Cormorant Garamond, self-hosted
assets/img/         proof screenshots and product shots

Design: near-black canvas (#050507), thin vertical grid lines, halo ring light, Cormorant Garamond editorial headlines with Pretendard body and monospace labels. All motion respects `prefers-reduced-motion`.
```

## Sections

1. Hero — editorial serif headline, halo ring art with proof cards, headline metrics (count-up), two primary CTAs
2. Proof — two infinite marquees of real screens (B2C students, then B2B workshops)
3. Philosophy — why good content doesn't sell, plus the five-step conversion system
4. Programs — Entry (KRW 49,000) · 1:1 (KRW 350,000) · Cohort (Dec 28) and the B2B panel
5. Products — HOOKPOD · WEB STUDIO
6. Reviews — messages from students and workshop participants
7. Free guides (5) and contact (1:1 · B2B)

## Deploy

Static site, no build step. GitHub Pages serves the `main` branch root (`/`), and `.nojekyll`
keeps the `assets/` folder untouched by Jekyll.

Live at `https://achiever2520.github.io/sflip-main-page/`.

## QA

At 1440 (desktop) and 390 (mobile viewport) the live page is checked for: HTTP 200, zero console
errors, zero horizontal overflow, every image loaded, no leftover Korean copy, no clipped or
ellipsized text, and working marquee, tilt, magnetic button, reveal and drawer behaviour.

## Copy rules

- Brand: **S-Flip**, founder **Saeun Kim**, styled as "Saeun Kim, Founder & CEO of S-Flip".
  "Achiever" stays as the personal education brand inside S-Flip.
- Currency: always explicit — `KRW 49,000`, `KRW 1.8M / month`. No bare `₩` sign.
- B2B results are attributed to **workshop participants**; account handles and company names stay private.
- No personal wealth or revenue boasting. Only figures the participant could show on screen.
