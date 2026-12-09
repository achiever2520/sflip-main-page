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
assets/style.css    design system, layout, responsive rules
assets/app.js       scroll reveal, magnetic CTA, 3D tilt, marquees, mobile drawer
assets/fonts/       Pretendard (variable) + Cormorant Garamond, self-hosted
assets/img/         proof screenshots and product shots
verify.py           Playwright QA script
```

## Sections

1. Hero — one-line identity, headline metrics, two primary CTAs
2. Proof — two infinite marquees of real screens (B2C students, then B2B workshops)
3. Philosophy — why good content doesn't sell, plus the five-step conversion system
4. Programs — Entry (KRW 49,000) · 1:1 (KRW 350,000) · Cohort (Dec 28) and the B2B panel
5. Products — HOOKPOD · WEB STUDIO
6. Reviews — messages from students and workshop participants
7. Free guides (5) and contact (1:1 · B2B)

## QA

```bash
export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/pw
export LD_LIBRARY_PATH=/workspace/libs/root/usr/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH
python3 verify.py
```

At 1440 (desktop) and 390 (mobile) the script asserts: zero console errors, zero horizontal
overflow, every image loaded, no leftover Korean copy, no clipped or ellipsized text, and working
marquee, tilt, magnetic button, reveal and drawer behaviour. It writes
`downloads/sflip_desktop.png` · `downloads/sflip_mobile.png` plus per-section shots and
`.qa-report.json`.

## Deploy

```bash
cd projects/sflip
git init && git add -A && git commit -m "feat: S-Flip official site (EN)"
gh repo create achiever2520/sflip --public --source . --push
gh api -X POST repos/achiever2520/sflip/pages -f 'source[branch]=main' -f 'source[path]=/'
```

Live at `https://achiever2520.github.io/sflip/`.

## Copy rules

- Brand: **S-Flip**, founder **Saeun Kim**, styled as "Saeun Kim, Founder & CEO of S-Flip".
  "Achiever" stays as the personal education brand inside S-Flip.
- Currency: always explicit — `KRW 49,000`, `KRW 1.8M / month`. No bare `₩` sign.
- B2B results are attributed to **workshop participants**; account handles and company names stay private.
- No personal wealth or revenue boasting. Only figures the participant could show on screen.
