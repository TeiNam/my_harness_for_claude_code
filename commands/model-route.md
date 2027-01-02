---
description: Recommend the model and effort level for the current task based on complexity and risk.
workloads: [core]
---

# Model Route Command

Recommend the model and effort level for the current task.

## Usage

`/model-route [task-description] [--budget low|med|high]`

## Routing Heuristic

Everything runs on `opus` (Opus 5.6). Choose the effort:

- `xhigh`: **the default** — coding, architecture, diagnosis, security, research, writing
- `high`: simple work whose steps are known and whose mistakes are easy to spot —
  search, lookups, single-file or mechanical edits, doc scaffolding
- Review: `opus` at `xhigh` plus Codex (`/cross-review`)

Other tiers, only for these cases:

- `sonnet` / `haiku`: the user asks for them, or (`sonnet`) the material must not be
  retained for 30 days
- `fable` (Fable 5.2, 2× Opus per token): the tier above Opus, with three roles —
  **solo** on a hard or complex problem Opus could not solve (two failed attempts
  or a loop at `xhigh`), **orchestrator** that plans, delegates and judges
  while `opus` executes, and **one-call final judge** on an
  unrecoverable-miss gate; never a standing agent assignment
- Codex (cross-family): independent second opinion, tie-break, mechanical grind — not a Claude tier

Set effort **per stage, not per pipeline**: a simple stage inside a hard pipeline
still runs at `high`. Past `opus` `xhigh` the ladder is `fable` when Opus still fails,
then a cross-family opinion from Codex (codex plugin — `codex:rescue`). If Opus or Sonnet refuses (safety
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
needs an explicit model and effort: a subagent with no model inherits Fable.
Alias resolution is provider-dependent (Bedrock: `haiku` → Haiku 4.5 unless
`ANTHROPIC_DEFAULT_HAIKU_MODEL` is pinned) — name the model that will actually run. The tier recommendation is
session-agnostic, but the *route to it* is not: on a Fable session the `fable`
rung is a `fork` (inherits the model, shares prompt cache — forks always
inherit and ignore overrides); on an Opus/Sonnet session, reach it with a
one-off `model: fable` override on the Agent call. A rung the session already
runs on is always cheapest via fork.

Full policy: `docs/rules-reference/model-routing.md`.

## Required Output

- recommended model and effort
- confidence level
- why this model fits
- how to reach it from the current session model (session switch, fork, or per-call override)
- for `fable`: the mode (solo / orchestrator / final judge)
- fallback model if first attempt fails

## Arguments

$ARGUMENTS:
- `[task-description]` optional free-text
- `--budget low|med|high` optional
