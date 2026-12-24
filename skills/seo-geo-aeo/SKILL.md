---
name: seo-geo-aeo
description: >
  SEO, GEO, and AEO website audit. Analyzes a URL or website for search engines (SEO), AI search such as ChatGPT Search, Perplexity, Gemini and Claude (GEO), and direct answers such as featured snippets and voice (AEO). Use when a user provides a URL, domain, or website and asks about search performance, rankings, AI search readiness, meta tags, schema markup, or visibility: "audit my site", "check my SEO", "why isn't my site ranking", "optimize for AI search".
origin: SNLabat/SEO-GEO-AEO-Skill
workloads: [frontend]
---

# SEO / GEO / AEO Audit

Report only what you saw. A page or tag is "missing" only after you looked for it in the raw HTML, the rendered page, and the sitemap.

## 1. Scope

Ask once unless the request already says it: **Quick** (homepage plus up to six pages, top issues) or **Full** (every page that carries content). Don't fetch before the answer.

## 2. Collect

Two tools see different things:

- **`curl -sL <url>`** — everything in `<head>` and the markup: title, meta description, robots, canonical, Open Graph, hreflang, JSON-LD, headings, links. `WebFetch` converts the page to markdown and **cannot see `<head>`**; relying on it reports every tag as missing.
- **`WebFetch`** — body copy, depth, authorship, questions and answers.

Fetch `robots.txt` and `sitemap.xml` with `curl` too, and read the `<loc>` list as it is.

Neither runs JavaScript. If the raw HTML is nearly empty, render it (`ego-browser skill` first, for the installed version's API):

```bash
ego-browser nodejs <<'EOF'
const task = await createTaskSpace("seo render <domain>");
const page = task.page("p1");
await page.goto("<url>");
console.log(JSON.stringify(await page.evaluate(() => ({
  title: document.title,
  canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
  robots: document.querySelector('meta[name="robots"]')?.content ?? null,
  description: document.querySelector('meta[name="description"]')?.content ?? null,
  jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
  headings: [...document.querySelectorAll("h1,h2")].map((h) => `${h.tagName}: ${h.textContent.trim()}`),
  textLength: document.body.innerText.length,
}))));
EOF
ego-browser nodejs <<'EOF'
await (await useTaskSpace("seo render <domain>")).finish({ keep: [] });
EOF
```

Fallback: the Orca browser (`orca goto`, `orca eval`). With neither, mark those items unverified. Content, schema or tags that appear **only after rendering** are a finding: many AI crawlers read raw HTML only.

**Pages, in order**: about/team, services or products, case studies, blog index and recent posts, contact, FAQ, then the rest of the sitemap. Skip legal, login, confirmation and deep archive pages. If the site is unreachable, say so and stop.

## 3. Signals

**SEO** — indexable (no stray `noindex`, no robots block on important paths), one canonical per page, unique title and description that match the page, one H1, descriptive internal links, valid JSON-LD for the page type, alt text, hreflang on multilingual sites, visible dates on dated content, no near-duplicate pages.

**GEO** — can an AI engine reach, understand and cite this?
- Crawler access. Search and training bots are separate settings: blocking the training bot does not remove a site from that engine's search, and blocking the search bot does.

  | Engine | Search | Training | On user request |
  |---|---|---|---|
  | OpenAI | `OAI-SearchBot` | `GPTBot` | `ChatGPT-User` |
  | Anthropic | `Claude-SearchBot` | `ClaudeBot` | `Claude-User` |
  | Perplexity | `PerplexityBot` | — | `Perplexity-User` |
  | Google | `Googlebot` | `Google-Extended` | — |
- Claims stated plainly near the top, with specific numbers, sources and dates.
- Named authors with credentials, a real about page, contact details, `Organization` with `sameAs`.
- Something original: own data, a point of view, first-hand experience.

**AEO** — a question as the heading with a 40–60 word answer right below it, a one-sentence definition of the main topic, steps as lists and comparisons as tables, consistent name/address/phone for a local business.

**Don't score these:**
- FAQ rich results ended on 2026-05-07 and HowTo before that. The markup is harmless, but its absence is not a gap.
- `llms.txt` and special "AI markup": Google says it does not use them.
- Meta keywords, keyword density, and fixed word counts.

## 4. Score and report

Score each dimension 1–10: 1–3 blocked or invisible, 4–5 significant gaps, 6–7 works with clear improvements, 8–9 minor refinements, 10 exemplary.

```
## <site> — <Quick/Full> audit, <date>, <n> pages

| Dimension | Score | Why |
|---|---|---|
| SEO | x/10 | … |
| GEO | x/10 | … |
| AEO | x/10 | … |

### Fix first
| Priority | Issue and page | Evidence | Fix | Effort |

### Working well
### Not verified
```

- Each finding quotes what was on the page and names the URL. No advice that would fit any site.
- Core Web Vitals, rankings, backlinks and traffic can't be read from HTML. Name the tool (PageSpeed Insights, Search Console) instead of guessing.
- A good site gets a short report. Don't invent problems.
- Produce a Word or PDF report only when asked — PDF through the `pdf` skill.
