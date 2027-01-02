# Performance Optimization

> This page is about model and context performance. To measure or improve the speed of code,
> load the `measure-performance` skill.

## Model Selection Strategy

> Full policy — task tables, agent-class map, orchestration, Codex — lives in
> [model-routing.md](./model-routing.md). Summary below.

**Opus 5.6** runs everything:
- `xhigh` — the default: coding, architecture, diagnosis, security, research, writing
- `high` — simple work: search, lookups, mechanical edits, doc scaffolding
- Review — `xhigh` plus Codex (`/cross-review`)
- Fast mode (`/fast`) is not usable here — see model-routing.md → Fast Mode
- Refusals: see model-routing.md → Refusals and fallback

**Fable 5.2** sits above it, for what Opus cannot solve and as orchestrator.
**Sonnet 5.6** and **Haiku 5.5** are used only on explicit request, or (Sonnet) for
material that must not be retained.

**Codex** (cross-family, not a Claude tier):
- Independent adversarial review — breaks the correlated blind spots of Claude reviewing Claude
- Tie-break when two Claude attempts disagree
- Large mechanical edits you want offloaded from Opus context

## Context Window Management

- One long task: keep it in one session with the full 1M window
  (model-routing.md → Context window has the setting and the measurement)
- Next task unrelated to the last: `/clear`
- Facts that must outlive a compaction (measured numbers, IDs, file paths): write
  them to a file

## Thinking depth + Plan Mode

Every model in the lineup thinks adaptively and thinking can't be turned off, so
the Option+T toggle, `alwaysThinkingEnabled`, and `MAX_THINKING_TOKENS` have no
effect. **Effort is the control:**

- `/effort <level>` for the session; `max` lasts for that session only
- `modelSettings["<model id>"].effortLevel` as the saved default
- Thinking counts toward the output limit. Leave `CLAUDE_CODE_MAX_OUTPUT_TOKENS`
  unset, or at 128000 for agentic coding — a low cap cuts long turns off at `high`
  and above
- Ctrl+O shows the thinking output

For complex tasks requiring deep reasoning:
1. Use `xhigh` (`max` only when a miss is very expensive)
2. Enable **Plan Mode** for structured approach
3. Use multiple critique rounds for thorough analysis
4. Use split role sub-agents for diverse perspectives

## Build Troubleshooting

If build fails:
1. Load `superpowers:systematic-debugging`
2. Fix the first error in dependency order (imports and types before logic), then rebuild
3. Two failed fixes on the same idea: test the idea itself before a third
