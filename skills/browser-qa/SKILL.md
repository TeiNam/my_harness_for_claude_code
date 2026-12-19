---
name: browser-qa
description: Use this skill to automate visual testing and UI interaction verification using browser automation after deploying features.
origin: harness
workloads: [frontend]
---

# Browser QA — Automated Visual Testing & Interaction

## When to Use

- After deploying a feature to staging/preview
- When you need to verify UI behavior across pages
- Before shipping — confirm layouts, forms, interactions actually work
- When reviewing PRs that touch frontend code
- Accessibility audits and responsive testing

## How It Works

라이브 페이지를 실제 사용자처럼 조작한다. 브라우저는 **`ego-browser` 가 1순위**다 — 작업 전에
`ego-browser skill` 을 실행해 설치된 버전의 사용법을 받고 그대로 따른다. 사용자의 로그인 세션을
그대로 쓰므로, 상태를 바꾸는 조작(제출·결제·삭제)은 실행 전에 사용자에게 확인한다.

`ego-browser` 가 없거나 실패하면 **Orca 임베디드 브라우저**(`orca-cli` 스킬)로 넘어간다 —
playwright MCP 는 등록하지 않는다. Orca CLI 매핑:

| 필요한 동작 | Orca CLI |
|---|---|
| 이동 | `orca tab create --url <URL>` · `orca goto --url <URL>` |
| 요소 파악 | `orca snapshot` — element ref(`@e1`)를 돌려준다. 셀렉터 대신 이걸 쓴다 |
| 조작 | `orca click --element @e1` · `fill --element @e1 --value` · `type` · `select` · `hover` · `keypress` · `scroll` |
| 검증 | `orca eval --expression <JS>` · `orca screenshot` · `orca wait` |
| 로그인 상태 | `orca tab profile create/set` — 세션 프로필로 유지된다(헤드리스에는 없는 이점) |

Orca 브라우저가 실패하면 Playwright 로 넘어간다(아래 Integration 절).

### Phase 1: Smoke Test
```
1. Navigate to target URL
2. Check for console errors (filter noise: analytics, third-party)
3. Verify no 4xx/5xx in network requests
4. Screenshot above-the-fold on desktop + mobile viewport
5. Check Core Web Vitals: LCP < 2.5s, CLS < 0.1, INP < 200ms
```

### Phase 2: Interaction Test
```
1. Click every nav link — verify no dead links
2. Submit forms with valid data — verify success state
3. Submit forms with invalid data — verify error state
4. Test auth flow: login → protected page → logout
5. Test critical user journeys (checkout, onboarding, search)
```

### Phase 3: Visual Regression
```
1. Screenshot key pages at 3 breakpoints (375px, 768px, 1440px)
2. Compare against baseline screenshots (if stored)
3. Flag layout shifts > 5px, missing elements, overflow
4. Check dark mode if applicable
```

### Phase 4: Accessibility
```
1. Run axe-core or equivalent on each page
2. Flag WCAG AA violations (contrast, labels, focus order)
3. Verify keyboard navigation works end-to-end
4. Check screen reader landmarks
```

## Output Format

```markdown
## QA Report — [URL] — [timestamp]

### Smoke Test
- Console errors: 0 critical, 2 warnings (analytics noise)
- Network: all 200/304, no failures
- Core Web Vitals: LCP 1.2s ✓, CLS 0.02 ✓, INP 89ms ✓

### Interactions
- [✓] Nav links: 12/12 working
- [✗] Contact form: missing error state for invalid email
- [✓] Auth flow: login/logout working

### Visual
- [✗] Hero section overflows on 375px viewport
- [✓] Dark mode: all pages consistent

### Accessibility
- 2 AA violations: missing alt text on hero image, low contrast on footer links

### Verdict: SHIP WITH FIXES (2 issues, 0 blockers)
```

## Integration

경로는 셋이다. 순서를 지킨다:

1. **`ego-browser`** — 1순위. 사용자의 로그인 세션을 그대로 쓰는 Chromium 이다. 작업 전에
   `ego-browser skill` 로 사용법을 받는다. 되면 여기서 멈춘다.
2. **Orca 임베디드 브라우저** (`orca-cli`) — 1번이 없거나 실패할 때. `ORCA_PANE_KEY`·
   `ORCA_AGENT_HOOK_PORT` 가 있으면 Orca 안이다. 위 표의 동작을 전부 커버한다.
3. **Playwright** — 1·2번이 **모두 실패할 때만**(Orca 미실행, 임베디드 브라우저가 막히는 사이트,
   영상 녹화가 필요한 경우). `npx playwright` 스크립트로 헤드리스 구동한다. 이 폴백이 잦아지면
   그때 MCP 로 등록한다: `claude mcp add -s user playwright -- npx -y @playwright/mcp
   --headless --browser chromium`.

Claude for Chrome 확장·`chrome-cli`·Puppeteer 는 이 경로에 넣지 않는다 — 조작 층(접근성
스냅샷·element ref·대기)이 없거나 Orca 와 중복이다.

