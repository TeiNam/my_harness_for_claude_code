---
name: exa-search
description: Neural search via Exa MCP for web, code, and company research. Use when the user needs web search, code examples, company intel, people lookup, or AI-powered deep research with Exa's neural search engine.
origin: harness
workloads: [core]
---

# Exa Search

> **Drift-prone skill.** Exa MCP tool names, parameters, and account limits can
> change. Confirm the exposed tool surface and current Exa docs before relying
> on a specific parameter or search behavior.

Neural search for web content, code, companies, and people via the Exa MCP server.

## When to Activate

- User needs current web information or news
- Searching for code examples, API docs, or technical references
- Researching companies, competitors, or market players
- Finding professional profiles or people in a domain
- Running background research for any development task
- User says "search for", "look up", "find", or "what's the latest on"

## MCP Requirement

Exa MCP server must be configured. Add to `~/.claude.json`:

```json
"exa": {
  "command": "npx",
  "args": ["-y", "exa-mcp-server"],
  "env": { "EXA_API_KEY": "YOUR_EXA_API_KEY_HERE" }
}
```

Get an API key at [exa.ai](https://exa.ai).
This repo's Exa setup (`mcp-configs/proxy/config.json` → hosted `https://mcp.exa.ai/mcp`) exposes two tools: `web_search_exa` and `web_fetch_exa`.
If your Exa server exposes additional tools, verify their exact names before depending on them in docs or prompts.

## Core Tools

### web_search_exa
General web search for current information, news, facts, companies, or people.

```
web_search_exa(query: "blog post on AI developments in 2026", objective: "Recent overviews first; pull release names and dates", numResults: 5)
```

**Parameters:**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `query` | string | required | Describe the ideal page, not just keywords. Add `category:company` or `category:people` in the query text to focus results |
| `objective` | string | required | What should rank first, what to exclude, and which facts to pull |
| `numResults` | number | 10 | Number of results |

### web_fetch_exa
Read one or more known URLs as clean markdown — use after `web_search_exa` when highlights are not enough.

```
web_fetch_exa(urls: ["https://docs.python.org/3/library/asyncio-task.html"], maxCharacters: 8000)
```

**Parameters:**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `urls` | string[] | required | Batch several URLs in one call |
| `maxCharacters` | number | 20000 | Per page; one call returns at most ~40 KB split across URLs |
| `offset` | number | 0 | Continue a long page from this character position |

## Usage Patterns

### Quick Lookup
```
web_search_exa(query: "Node.js 22 new features overview", objective: "Official release notes first", numResults: 3)
```

### Code Research
```
web_search_exa(query: "guide to Rust error handling with the Result type and the ? operator", objective: "Official docs and well-known blogs; pull code examples", numResults: 5)
web_fetch_exa(urls: ["<best result URL>"], maxCharacters: 6000)
```

### Company or People Research
```
web_search_exa(query: "category:company Vercel funding and valuation 2026", objective: "Funding rounds with dates and amounts", numResults: 3)
web_search_exa(query: "category:people AI safety researchers at Anthropic", objective: "Profiles with current role", numResults: 5)
```

### Technical Deep Dive
```
web_search_exa(query: "WebAssembly component model status and adoption", objective: "Spec status and production adopters", numResults: 5)
web_fetch_exa(urls: ["<spec URL>", "<adoption write-up URL>"], maxCharacters: 8000)
```

## Tips

- Use `web_search_exa` for current information, company lookups, and broad discovery; write `objective` so the ranking matches what you need
- Use search operators like `site:`, quoted phrases, and `intitle:` to narrow results
- Use `web_fetch_exa` for full page text or code samples; lower `maxCharacters` for focused reads

## Related Skills

- `deep-research` — Full research workflow using exa, brave-search, and fetch together
