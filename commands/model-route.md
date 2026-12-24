---
description: Recommend the best model tier for the current task based on complexity, risk, and budget.
workloads: [core]
---

# Model Route Command

Recommend the best model tier for the current task by complexity and budget.

## Usage

`/model-route [task-description] [--budget low|med|high]`

## Routing Heuristic

First ask: **is the box open or closed?** Reasoning depth only pays when the
shape of the answer is undecided. Criteria already supplied, or cause and fix
already established → nothing left to search → `sonnet`.

- `haiku` (Haiku 5.5): deterministic, low-risk mechanical changes, search
- `sonnet` (Sonnet 5.6): closed box — implementation from a settled spec, refactors,
  scanning against a supplied rubric, rewriting what a detector already flagged,
  applying a fix whose cause is known
- `opus` (Opus 5.6, default effort `medium`): **the default** — everyday coding in the
  main session, architecture, security, deep/adversarial review, ambiguous
  requirements, diagnosing an unknown cause, judging whether meaning survived
- `fable` (Fable 5.2, 2× Opus per token): the tier above Opus, with three roles —
  **solo** on a hard or complex problem Opus could not solve (two failed attempts
  or a loop at raised effort), **orchestrator** that plans, delegates and judges
  while `opus`/`sonnet`/`haiku` execute, and **one-call final judge** on an
  unrecoverable-miss gate; never a standing agent assignment
- Codex (cross-family): independent second opinion, tie-break, mechanical grind — not a Claude tier

Tier **per stage, not per pipeline**: detect → fix → judge is
`sonnet` → `sonnet` → `opus`, not `opus` × 3.

Default to Opus 5.6. Route a piece down to Sonnet 5.6 once its spec, rubric or cause
is settled, and to Haiku 5.5 when it is mechanical; bring it back up when the first
attempt fails or it needs a decision. Past Opus the ladder is: raise
**effort** (`high` → `xhigh`) → `fable` when Opus still fails → a cross-family
opinion from Codex (codex plugin — `codex:rescue`). If Opus or Sonnet refuses (safety
classifier), the refusal stands — the harness does not fall back to an earlier
generation (model-routing.md → Refusals and fallback); rephrase, or go to Codex.
Fast mode is not usable on this lineup.

**Factor the current session model** (visible in the environment — Opus 5.6 is the
daily main, sometimes Fable 5.2). Moving *to* Opus 5.6 keeps the earlier reasoning,
so Fable → Opus or Sonnet → Opus is a plain `/model opus`. Any move *off* Opus drops
it: go up to Fable or down to Sonnet with a handoff summary, preferably in a fresh
session. When the recommendation
is Fable, also say which mode fits — solo, orchestrator, or one judging call —
and point to the `fable-mode` skill. On a Fable session, every delegated piece
needs an explicit tier: a subagent with no model inherits Fable.
Alias resolution is provider-dependent (Bedrock: `haiku` → Haiku 4.5 unless
`ANTHROPIC_DEFAULT_HAIKU_MODEL` is pinned) — name the model that will actually run. The tier recommendation is
session-agnostic, but the *route to it* is not: on a Fable session the `fable`
rung is a `fork` (inherits the model, shares prompt cache — forks always
inherit and ignore overrides); on an Opus/Sonnet session, reach it with a
one-off `model: fable` override on the Agent call. A rung the session already
runs on is always cheapest via fork.

Full policy: `docs/rules-reference/model-routing.md`.

## Required Output

- recommended model
- confidence level
- why this model fits
- how to reach it from the current session model (session switch, fork, or per-call override)
- for `fable`: the mode (solo / orchestrator / final judge)
- fallback model if first attempt fails

## Arguments

$ARGUMENTS:
- `[task-description]` optional free-text
- `--budget low|med|high` optional
