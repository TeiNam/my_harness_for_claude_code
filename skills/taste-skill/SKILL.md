---
name: supanova-design-engine
description: Supanova Landing Page Design Engine. Generates premium, conversion-optimized landing pages using pure HTML + Tailwind CSS (CDN). Overrides default LLM biases toward generic templates. Enforces Korean typography standards, layout variety, honest social proof, and a check of the rendered page for standalone HTML output.
origin: supanova-design-skill-main (based on Leonxlnx/taste-skill)
workloads: [frontend]
---

# Supanova Design Engine

One standalone HTML file, Korean first, that doesn't look generated.

## Baseline

`DESIGN_VARIANCE 8` (1 symmetric – 10 experimental) · `MOTION_INTENSITY 6` (1 still – 10 cinematic) · `VISUAL_DENSITY 3` (1 airy – 10 packed) · `LANDING_PURPOSE conversion` (brand, portfolio, saas, ecommerce)

Move these with what the user asks for; don't ask them to set numbers. Improving an existing page: keep its content, brand colors and working parts, and change what is below the bar.

## Document setup

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>페이지 제목</title>
  <meta name="description" content="페이지 설명">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <script src="https://cdn.jsdelivr.net/npm/iconify-icon@3/dist/iconify-icon.min.js"></script>
  <style type="text/tailwindcss">
    @theme {
      --font-sans: "Pretendard Variable", Pretendard, system-ui, sans-serif;
      --color-accent: oklch(0.7 0.15 160);
    }
    @layer base { body { @apply break-keep antialiased; } }
  </style>
</head>
```

- Tailwind v4 is configured in CSS (`@theme`). `tailwind.config` belongs to v3.
- **`break-keep` is the class for `word-break: keep-all`.** There is no `break-keep-all`; it does nothing.
- The browser build is for drafts. When the page goes live, say so and compile the CSS: `npx @tailwindcss/cli -i in.css -o out.css --minify`.
- Icons: Iconify Solar (`<iconify-icon icon="solar:arrow-right-linear">`). No emoji.
- Placeholder images: `https://picsum.photos/seed/{name}/{w}/{h}`, marked as placeholders. Unsplash links break.
- Motion: CSS and `IntersectionObserver` first. Animate `transform` and `opacity` only, no scroll listeners, and respect `prefers-reduced-motion`.

## Korean typography and copy

- Pretendard for Korean; pair a display face (Geist, Outfit, Satoshi) for Latin headlines if it helps. Not Inter, Roboto, Arial, Noto Sans KR.
- Headlines `text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight`. `leading-none` clips Hangul. Body `leading-relaxed max-w-[65ch]`.
- Write Korean, don't translate it: "지금 시작하세요", not "시작을 하세요 지금". One speech level throughout (합니다/하세요).
- CTA says what happens: "무료로 시작하기", "3분 만에 만들어 보기".
- Banned: 혁신적인, 획기적인, 차세대, 원활한, 게임 체인저, Lorem ipsum. Say the concrete thing instead.

## Layout

- Neighboring sections never share a layout. With variance above 4 the hero is not centered: split, left-aligned against an asset, asymmetric space, or full-bleed image with text.
- Order: navigation → hero → proof strip → features → testimonials → CTA → footer. Drop what the user has no content for.
- Features: bento grid, alternating rows or a comparison — not three equal cards.
- `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`; full-height sections `min-h-dvh`, not `h-screen` (it jumps on iOS). Mobile first.

## Color and depth

- One neutral base and one accent below 80% saturation. Don't mix warm and cool greys.
- **No purple-to-blue gradients, neon glow, or pure `#000`.** At most one gradient text.
- Light or dark follows the product, not habit.
- Cards only where elevation means something; tint shadows toward the background.
- Buttons have hover, active and visible focus states, and are at least 48 px tall.

## Proof must be real

Testimonials, customer counts, ratings, logos and press mentions come from the user. Without them, use visible placeholders (`[고객사 로고]`, `[실제 후기 필요]`) and list them when you hand the page over. No invented numbers, names, countdowns, "남은 자리 3개", or "지금 N명이 보는 중".

## Before handing it over

Open the page in a browser at 390 px and 1280 px, take screenshots and look at them. Fix and look again until all hold:

- [ ] Hangul renders in Pretendard, and no word breaks in the middle
- [ ] No horizontal scroll on mobile; nothing overlaps or is cut off
- [ ] Neighboring sections differ in layout
- [ ] No console errors, broken images or missing icons
- [ ] Text contrast is at least 4.5:1, and Tab reaches every link and button
- [ ] Every placeholder is visibly a placeholder and on the hand-over list
