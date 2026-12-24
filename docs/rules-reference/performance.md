# Performance Optimization

## Model Selection Strategy

> Full policy — task tables, agent-class map, orchestration, Codex — lives in
> [model-routing.md](./model-routing.md). Summary below.

**Haiku 5.5** (high-volume, latency-sensitive work; ~20× cheaper than Sonnet 5.6 below 100k prompt tokens):
- Lightweight agents with frequent invocation
- Mechanical edits, search, doc scaffolding
- Worker agents in multi-agent systems

**Sonnet 5.6** (closed-box execution, half the price of Opus):
- Multi-file implementation and refactors from a settled spec
- PR and code review
- **Closed-box work**: scanning against a supplied rubric/taxonomy, rewriting
  spans a detector already flagged, implementing a fix whose cause and remedy
  are known. No search space left → no reason to pay for reasoning depth.

**Opus 5.6** (**the default session model** and the deep-reasoning tier; default effort `medium`; `fable`/Fable 5.2 sits above it — for what Opus cannot solve, and as orchestrator):
- Everyday coding in the main session, and orchestrating subagents
- Complex architectural decisions
- Security analysis and adversarial review
- Ambiguous requirements, system-wide debugging
- **Open-box work**: diagnosing an unknown cause, judging whether meaning or
  fact survived a transformation, finding what the taxonomy doesn't cover yet
- Long-horizon autonomous runs (overnight builds, large migrations) at `xhigh` effort
- Final adversarial judge on highest-stakes output at `xhigh`/`max`
- Fast mode (`/fast`) is not usable here — see model-routing.md → Fast Mode
- Refusals: see model-routing.md → Refusals and fallback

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
1. Raise the effort level
2. Enable **Plan Mode** for structured approach
3. Use multiple critique rounds for thorough analysis
4. Use split role sub-agents for diverse perspectives

## Build Troubleshooting

If build fails:
1. Use **build-error-resolver** agent
2. Analyze error messages
3. Fix incrementally
4. Verify after each fix
