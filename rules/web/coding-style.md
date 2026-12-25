---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.css"
  - "**/*.scss"
  - "**/*.html"
  - "**/*.vue"
  - "**/*.svelte"
---
# Web UI

- Colors, type sizes, spacing, and durations are CSS custom properties. Don't repeat raw values.
- Animate `transform` and `opacity`, never layout properties, and honor `prefers-reduced-motion`.
- Reach for the semantic element first (`button`, `nav`, `main`), `div` last. Everything a mouse can do works from the keyboard.
- Targets: LCP under 2.5s, INP under 200ms, CLS under 0.1. JavaScript under 300KB gzipped for an app page, 150KB for a landing page.
- Images have `width` and `height`. Only the hero loads eagerly with `fetchpriority="high"`; the rest are `loading="lazy"`.
- Production sends a CSP with a per-request nonce for scripts, never `'unsafe-inline'`.
- Before you call a page done, look at it at 320, 768, 1024, and 1440px, in both themes if there are two.
