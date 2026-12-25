# Agent Orchestration

## Subagent Routing (overrides "PROACTIVELY" / "MUST BE USED" phrasing everywhere)

**Delegation is the default whenever the work has a shape.** Any "use PROACTIVELY",
"MUST BE USED", or "immediately" wording elsewhere marks a *candidate*; this section
decides which vehicle carries it.

This **reverses** the previous rule — "default is inline work, a subagent is the
exception" (dropped 2026-08-30). That rule was right for its time: cold agents ran
with no harness context, no rubric, no skills, so inline work was simply better
work. The premise is gone. CLAUDE.md and `rules/` reach every non-fork subagent
automatically, agents preload their rubric through `skills:`, and `fork`
carries the entire conversation. Delegating no longer costs quality, so the only
open question is *which vehicle*.

| The work is… | Vehicle |
|---|---|
| a role with a standing rubric (review, research, technical writing) | the matching `agents/` entry — **delegate, don't deliberate** |
| planning or designing from self-contained input | the built-in `Plan` agent with `model: "opus"` |
| dependent on what just happened in this conversation | **`fork`** (`/fork-as <agent>` when a rubric also applies) |
| broad reading where only the conclusion matters (repo-wide search, audit) | `Explore` or a cold agent — keeps the transcript out of the main context |
| 2+ genuinely independent tasks | parallel `Agent` calls in a single message |
| answerable by one tool call (a grep, a file read, a test run) | inline — delegation has a floor cost and a one-liner is below it |
| fan-out, a task DAG, a coordinator loop | Orca `orchestration`, not this session |

**On a Fable session, name the tier on every delegation.** A subagent with no model of its own — `fork`, `general-purpose`, the built-in `Explore` — inherits Fable at 2× the Opus price (measured 2026-11-15). Use an `agents/` entry (its tier is in frontmatter) or pass `model` on the call; the `fable-mode` skill has the stage → tier table and the brief template.

Hard limits remain, but they cap **concurrency and recursion** — not frequency:

- **Max 3 concurrent** unless the user asks for more scale. Beyond that it is Orca's.
- **No chains** — never spawn an agent whose main job is to spawn more. The
  `subagent:budget` hook pins every subagent as a leaf, and a fork cannot fork.
- **No reviewer after every edit.** Delegate review when there is something to review
  — a finished change, a non-trivial diff, security-sensitive code — not per keystroke.
- **Smell test** — if writing the agent prompt takes longer than doing the task, do
  the task.

Rationale for the shape of the cap: concurrency and recursion multiply cost
super-linearly, so they stay bounded. A single delegation is cheap and now carries
the harness with it, so it is no longer rationed.

## Frontmatter Conventions

Beyond `name` / `description` / `tools` / `model`, two fields carry harness policy.

**`skills:` — preload the agent's rubric.** The field injects each skill's *full*
SKILL.md body at startup, not its description, so a cold agent stops guessing at
domain rules it cannot see. Rules:

1. **Workload alignment.** Preload only a skill whose `workloads:` intersects the
   agent's, or a `core` skill (those are always installed). Otherwise a user who
   installed just that agent's workload gets a broken preload.
2. **Rubric only.** Preload what *is* the agent's standard of judgment, not what
   might help — the body is paid on every invocation. Everything else stays
   reachable through the Skill tool.
3. **Cap at 2.**

**`tools:` — always keep `Skill` in the allowlist.** An explicit `tools:` list *is* the
entire pool; only omitting the field inherits everything. A list without `Skill`
therefore locks the agent out of every skill — harness and plugin alike — and
`skills:` only covers what you named up front. Every agent carries `Skill`, which is
what makes plugin skills (ponytail, superpowers,
ui-ux-pro-max, easy-rdbms) reachable from inside a subagent: `skills:` guarantees the
rubric, `Skill` covers the rest on demand. The cost is the skill listing in the
subagent's context — throttle with `skillListingMaxDescChars` /
`skillListingBudgetFraction` in `settings.json` if it grows.

**`effort:` — pin only where the depth is known in advance.** Frontmatter beats the
session's `/effort`. Without it, a subagent follows the session level only when it
runs on the **same model** as the main thread; on another model it runs at the
level saved for that model in `modelSettings`, else `medium`
([sub-agents](https://code.claude.com/docs/en/sub-agents.md#choose-an-effort-level)).
So under the default Opus 5.6 session, `/effort max` reaches an unpinned `opus`
agent and never an unpinned `sonnet` one.

| Class | Setting |
|---|---|
| `opus`, open box (design, unknown-cause diagnosis, multi-source synthesis) | `effort: high` |
| `opus`, unrecoverable miss (security, fidelity audit, taxonomy discovery) | `effort: high` (see below) |
| `haiku`, mechanical high-frequency | `effort: medium` (Haiku 5.5 — see below) |
| `sonnet` (`typescript-reviewer`, `code-explorer`, detector and writers) | **unset** — Sonnet's own level (`medium`, or the one `/effort` saved for Sonnet) |

**Why `medium` for `haiku` (Haiku 5.5, 2026-11).** Haiku 5.5 is the first Haiku
with effort (default `medium`). Official guidance: *"`low` … In long agent prompts,
the model is more likely to skip a search, stop early, or skip a check at this
level."* A Claude Code subagent runs under a long system prompt, and `docs-lookup`
depends on exactly those steps.

**Why `high` for the `opus` agents (Opus 5.6, 2026-12).** Level names are
model-relative: *"A level doesn't produce the same amount of thinking as on"* the
previous Opus, and the default is `medium`. These agents exist for calls where a
miss is expensive, so they stay one level above it — drop one to the default only
after measuring that it still catches the same things. `xhigh` and `max` are for
work where a gain was measured: reach them per call (`/effort`), not in frontmatter.

This is the frontmatter form of the tiering rule in `model-routing.md`: reach for
effort before reaching for a higher tier. `fable` (Fable 5.2, the tier above Opus)
is deliberately absent from this table — it never appears in frontmatter; it is
reached by session (`/model fable`), per call (one-off `model` override), or a
fork when the session runs Fable, per model-routing.md → Fable 5.2 roles. Deliberately still unused: `memory:`,
`isolation:`, `maxTurns:`, `permissionMode:`, `experimental.cacheTtl` — adopt
them per agent when there is a reason, not as a sweep.

## Available Agents

| Agent | Model | When to use |
|-------|-------|-------------|
| code-reviewer | opus | The Claude side of `/cross-review`; alone only when the user asks for a Claude-only review |
| typescript-reviewer | sonnet | A TypeScript or React review specifically |
| deep-researcher | opus | Web research with sources (exa + Brave) |
| docs-lookup | haiku | Current library docs, versions, signatures |
| code-explorer | sonnet | Tracing how one existing feature works before changing it |
| tech-writer-monolith, tech-doc-writer, tech-fidelity-auditor, doc-quality-detector, doc-clarity-reviewer | mixed | Called by the `tech-writer` skill |

Planning goes to the built-in `Plan` agent, searching to `Explore`, and implementation
from a settled spec to `general-purpose` with `model: "sonnet"`. Twenty-five agents that
nobody called in six weeks were removed on 2026-12-25; `docs/harness-assets.md` lists what
replaces each one. Small edits, single-file fixes, and doc changes need no agent.

## Parallel Task Execution

When the gate justifies multiple agents, launch independent ones in parallel
(max 3 concurrent unless the user asked for more):

```markdown
# GOOD: Parallel execution
Launch 3 agents in parallel:
1. Agent 1: Security analysis of auth module
2. Agent 2: Performance review of cache system
3. Agent 3: Type checking of utilities

# BAD: Sequential when unnecessary
First agent 1, then agent 2, then agent 3
```

