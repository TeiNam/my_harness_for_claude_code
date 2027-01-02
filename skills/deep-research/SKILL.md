---
name: deep-research
description: Multi-source deep research using the exa and Brave Search MCPs and the built-in WebFetch tool. Searches the web, synthesizes findings, and delivers cited reports with source attribution. Use when the user wants thorough research on any topic with evidence and citations, or a scan of what happened in a niche in the last 7 days ("research my niche", "what's trending", "this week's news").
origin: harness
workloads: [research]
---

# Deep Research

> **Drift-prone skill.** Exa and Brave MCP tool names, quotas, and result
> shapes change. Verify the configured MCP tools and current API docs before
> promising coverage or quoting live source counts.

Produce thorough, cited research reports from multiple web sources using the exa and Brave Search MCPs and the built-in WebFetch tool.

## When to Activate

- User asks to research any topic in depth
- Competitive analysis, technology evaluation, or market sizing
- Due diligence on companies, investors, or technologies
- Any question requiring synthesis from multiple sources
- User says "research", "deep dive", "investigate", or "what's the current state of"

## MCP Requirements

Two search engines with separate indexes are registered in `mcp-configs/proxy/config.json`. Use both on every sub-question: a page one index misses often turns up in the other. If one is down, search with the other and say so in Methodology. The built-in `WebSearch` is not available on Bedrock, so do not plan around it:
- **exa** — `web_search_exa` (search by meaning: describe the page you want), `web_fetch_exa` (read URLs)
- **brave-search** — `brave_web_search` and `brave_news_search` (keywords, exact names, date filters), `brave_llm_context` (passages already pulled from the top pages, for a quick answer to a narrow question)
- **WebFetch** (built-in) — read one URL. It returns a model-processed extract, not the raw page, so name the facts to pull in `prompt`; when you need verbatim text (quotes, tables, numbers), use `web_fetch_exa` instead

firecrawl (`firecrawl_search`, `firecrawl_scrape`) is not registered here; use it only if it is installed in the session.

## Workflow

### Step 1: Understand the Goal

Ask 1-2 quick clarifying questions:
- "What's your goal — learning, making a decision, or writing something?"
- "Any specific angle or depth you want?"

If the user says "just research it" — skip ahead with reasonable defaults.

### Step 2: Plan the Research

Break the topic into 3-5 research sub-questions. Example:
- Topic: "Impact of AI on healthcare"
  - What are the main AI applications in healthcare today?
  - What clinical outcomes have been measured?
  - What are the regulatory challenges?
  - What companies are leading this space?
  - What's the market size and growth trajectory?

### Step 3: Execute Multi-Source Search

For EACH sub-question, search using available MCP tools:

**With exa:**
```
web_search_exa(query: "<description of the ideal page>", objective: "<what should rank first, facts to pull>", numResults: 8)
```

**With brave-search:**
```
brave_web_search(query: "<keywords>", count: 10, freshness: "py")
brave_news_search(query: "<keywords>", count: 10, freshness: "pm")
brave_llm_context(query: "<narrow question>", maximum_number_of_tokens: 4096)
```
`freshness` is `pd`/`pw`/`pm`/`py` (day/week/month/year) or `YYYY-MM-DDtoYYYY-MM-DD`; `brave_news_search` covers only the last day unless you set it. For Korean sources add `country: "KR", search_lang: "ko"`.

**Search strategy:**
- Use 2-3 different keyword variations per sub-question
- Mix general and news-focused queries (put the recency you need — a year, "latest", "announced" — into the exa description)
- Aim for 15-30 unique sources total
- Prioritize: academic, official, reputable news > blogs > forums

**Keep each tool output small.** Use narrow search terms and pull only the passage you need; widen only if the first look misses. This limits what you load per call, not how many sources you check.

### Step 4: Deep-Read Key Sources

For the most promising URLs, fetch full content:

**With exa:**
```
web_fetch_exa(urls: ["<url1>", "<url2>"], maxCharacters: 8000)
```

**With WebFetch:**
```
WebFetch(url: "<url>", prompt: "<facts to extract; keep numbers, dates and names verbatim>")
```

Read 3-5 key sources in full for depth. Do not rely only on search snippets.

### Step 5: Synthesize and Write Report

Structure the report:

```markdown
# [Topic]: Research Report
*Generated: [date] | Sources: [N] | Confidence: [High/Medium/Low]*

## Executive Summary
[3-5 sentence overview of key findings]

## 1. [First Major Theme]
[Findings with inline citations]
- Key point ([Source Name](url))
- Supporting data ([Source Name](url))

## 2. [Second Major Theme]
...

## 3. [Third Major Theme]
...

## Key Takeaways
- [Actionable insight 1]
- [Actionable insight 2]
- [Actionable insight 3]

## Sources
1. [Title](url) — [one-line summary]
2. ...

## Methodology
Searched [N] queries across web and news. Analyzed [M] sources.
Sub-questions investigated: [list]
```

### Step 5.5: Verify Citations

Check every claim in the draft against the Quality Rules below. If a claim has no source, or rests on a single source without an "unverified" label, go back to Step 3 for that sub-question and search again. Deliver only when every claim passes.

### Step 6: Deliver

The reader sees only the final answer, not the research: anything you found and left out is lost to them.

- **Short topics**: Post the full report in chat
- **Long reports**: Post the executive summary + key takeaways, save full report to a file

## Niche Scan Mode (last 7 days)

For "what's trending in my niche" requests the report becomes a dated story table:

- Exclude anything older than 7 days from today, without exception. Verify every publish date — ask `WebFetch` for the visible publish date verbatim; missing or unclear date means exclude.
- Indexed search (exa, Brave) and logged-in feeds are different evidence. Reddit home / X For You need a real browser — `ego-browser` first, then the Orca embedded browser; if feeds are unavailable, continue with indexed results and label the missing coverage.
- Read original post bodies and article text only. Never scrape comments or replies.
- Output one compact table — theme, platforms, key sources, representative links, attention signals, what is being debated, why it matters for the niche, shareable angle — with the coverage note outside it. If fewer than 20 themes pass the filter, say so instead of padding.
- To turn a row into a LinkedIn post, the user types `/post-writer` with the row.

## Parallel Research with Subagents

For broad topics, use Claude Code's Task tool to parallelize:

```
Launch 3 research agents in parallel:
1. Agent 1: Research sub-questions 1-2
2. Agent 2: Research sub-questions 3-4
3. Agent 3: Research sub-question 5 + cross-cutting themes
```

Each agent searches, reads sources, and returns findings. The main session synthesizes into the final report.

## Quality Rules

1. **Every claim needs a source.** No unsourced assertions.
2. **Cross-reference.** If only one source says it, flag it as unverified.
3. **Recency matters.** Prefer sources from the last 12 months.
4. **Acknowledge gaps.** If you couldn't find good info on a sub-question, say so.
5. **No hallucination.** If you don't know, say "insufficient data found."
6. **Separate fact from inference.** Label estimates, projections, and opinions clearly.

## Examples

```
"Research the current state of nuclear fusion energy"
"Deep dive into Rust vs Go for backend services in 2026"
"Research the best strategies for bootstrapping a SaaS business"
"What's happening with the US housing market right now?"
"Investigate the competitive landscape for AI code editors"
```
