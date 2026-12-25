# Model Routing Policy

Authoritative policy for which Claude model each task and agent runs on. This
is the single source of truth; `performance.md`, `commands/model-route.md`, and
the agent frontmatter all defer to it.

## Current Lineup (2026-12, Fable 5.2 / Opus 5.6 / Sonnet 5.6 / Haiku 5.5)

| Alias | Resolves to | Character |
|-------|-------------|-----------|
| `fable` | **Fable 5.2** | The tier above Opus, for demanding reasoning and long-horizon agentic work (Mythos 5.2 is the same model for verified organizations). $8/$40 per MTok — **2× Opus per token** — and cache reads are $0.20 (0.025×), the same as Opus, so in a cache-heavy Claude Code session the premium is almost entirely the 2× on output. Thinking always on, latency class "moderate" like Opus. **Three roles** (see "Fable 5.2 roles" below): solo solver of problems Opus could not solve, orchestrator that plans, delegates and judges, and one-call final judge. **Never a frontmatter assignment** — reach it by session (`/model fable`), per call, or `fork`. Operating rules: the `fable-mode` skill. |
| `opus` | **Opus 5.6** | **The default.** The session model for everyday coding, and the deep-reasoning tier: architecture, ambiguity, adversarial review, hard debugging, long-horizon autonomous runs, high-stakes judging. $4/$20, cache reads $0.20 (0.05×). Default effort `medium`; levels are recalibrated each generation, so don't carry an old setting over unmeasured. Thinking cannot be disabled. Needs Claude Code ≥ v2.1.354 and 30-day data retention (see "Data retention"). Escalate *within* the tier via effort (`high` → `xhigh` → `max`) before reaching for `fable`. |
| `sonnet` | **Sonnet 5.6** | Closed-box work: implementation from a settled spec, refactors, PR review, rubric scans, known-cause fixes. $2/$10, cache reads $0.10 (0.05×). Default effort `medium`; `low` is the cost lever and holds up well. Thinking cannot be disabled. Needs Claude Code ≥ v2.1.354. |
| `haiku` | **Haiku 5.5** (pin required on Bedrock) | Mechanical edits, search, doc scaffolding, high-frequency workers. Price: $0.10/$0.50 per MTok for prompts up to 100k tokens, $0.50/$2.50 above — keep haiku subagent context under 100k. Adaptive thinking with effort, default `medium`; `low` skips searches/checks and stops early in long agent prompts, so harness haiku agents pin `medium`. Measured 2026-11-03 with the skill evals: strong baseline judgment, but it rarely invokes skills on its own — put the trigger first in descriptions of skills that guard destructive or billing actions. |

> **Use aliases, never version IDs.** Agent frontmatter must say `model: sonnet`,
> not `model: claude-sonnet-5-6`. Aliases auto-resolve to the current lineup, so
> the harness follows model upgrades without a mass re-tag. The one place a
> pinned ID belongs is application code calling the API (see `skills/claude-api`).

### Current generation only

The harness uses **Opus 5.6, Sonnet 5.6, Haiku 5.5, and Fable 5.2 — nothing
earlier.** The lineup lives in one file, `scripts/lib/model-lineup.js`, and
`npm run optimize-settings` enforces it in `~/.claude/settings.json` two ways
(read-only check, exit 1 on drift; `-- --apply` writes):

1. **Alias pins** — `ANTHROPIC_DEFAULT_OPUS_MODEL`, `…_SONNET_MODEL`,
   `…_HAIKU_MODEL`, `…_FABLE_MODEL` name the current IDs (with the Bedrock
   `global.anthropic.` prefix when the settings say Bedrock), so an alias cannot
   resolve to another generation. All four env vars are honoured (measured
   2026-11-15: pinning `fable` to 5.1 and `opus` to Opus 5 changed what ran).
2. **`availableModels`** — the same four **full IDs**. A request for anything
   else, alias or explicit ID, runs on an allowed model instead. Measured
   2026-12-25: `--model global.anthropic.claude-opus-5-5` ran on Opus 5.6. The
   list must be IDs: an **alias** entry (`["opus", …]`) allows the whole family,
   and Opus 5, Fable 5.1 and Haiku 4.5 all still ran (measured 2026-11-15).

Consequences:

- **No fallback to an earlier generation**, not even after a safety refusal
  (see "Refusals and fallback").
- The default session model (`model` in settings) is the user's choice and is
  never rewritten; a legacy value there is reported.
- Moving to a new generation: edit `model-lineup.js`, run
  `npm run optimize-settings -- --apply`, then update this page. Run the edit
  first — with an old table, `--apply` moves the settings *back*.

### Provider caveat — aliases resolve per provider

The table above is the Anthropic API resolution. The owner runs on **Amazon
Bedrock**; measured there 2026-12-25 with no pins (Claude Code 2.1.358,
ap-northeast-2, `claude -p --model <alias> --output-format json` → `modelUsage`):

| Alias | Unpinned on Bedrock |
|-------|---------------------|
| `opus` | `global.anthropic.claude-opus-5-6` |
| `sonnet` | `global.anthropic.claude-sonnet-5-6` |
| `haiku` | `global.anthropic.claude-haiku-4-5-20251001-v1:0` — **an older generation** |

So the `haiku` pin is what keeps haiku agents current; the other pins hold the
generation still, so a Claude Code upgrade cannot move the fleet silently. Rerun
the command above after any upgrade.

Region prefixes: Opus 5.6 and Fable 5.2 exist on Bedrock only as `us.` and
`global.` profiles (Sonnet 5.6 adds `in.`), and only on `bedrock-runtime`. With an
EU or AP prefix, Claude Code can stay on Opus 5.5 and Sonnet 4.5 — keep
`ANTHROPIC_BEDROCK_REGION_PREFIX=global`. Seoul serves a bare, in-Region ID for
Opus 5.5 only (measured 2026-12-25: bare Opus 5.6, Sonnet 5.6, Haiku 5.5 and
Fable 5.2 IDs all return `ValidationException`), so the current lineup needs
`global.` from Korea.

### Data retention

**Opus 5.6 and Fable 5.2 are Covered Models: 30-day retention is required.** On
Bedrock the account's data retention mode must be `aws_review`; prompts and
outputs then stay in AWS for up to 30 days for abuse detection. Sonnet 5.6 and
Haiku 5.5 have no such requirement — use `sonnet` for material that must not be
retained (client data under a no-retention clause).

### Effort settings (Claude Code)

- Claude Code starts every model in the lineup at `medium`. The API default is
  `medium` too, except Fable 5.2 (`high`).
- A top-level `effortLevel` in **user** settings is ignored for every model in
  this lineup. Save the level with `/effort` or
  `modelSettings["claude-opus-5-6"].effortLevel`. The key names one model version,
  so a level saved for the previous generation does not carry over.
- A subagent without `effort:` follows the session level only when it runs on the
  **same model** as the main conversation. On another model it runs at the level
  saved for that model, else `medium`.
- `max` isn't accepted in either settings key — it's per session only.
- Don't set `CLAUDE_CODE_EFFORT_LEVEL`: the env var overrides subagent `effort:`
  frontmatter, which flattens the fleet's per-agent tiers.
- `MAX_THINKING_TOKENS` does nothing here: every model in the lineup uses
  adaptive thinking, which effort controls.

### Context window

All four models run with a native 1M window; the `[1m]` suffix is accepted and
changes nothing. What limits a session is the **auto-compact window**: `auto` is
400K on these models and compacts at about 367K. The setting is per model
(`modelSettings[<id>].autoCompactWindow`, saved by `/autocompact 1M`) and **beats
the top-level `autoCompactWindow`** — in the owner's transcripts, sessions
compacted at 867K under a top-level `900000`, then at 367–380K once per-model
`"auto"` entries appeared (2026-12-02).

**For accuracy, give one long task the full window and `/clear` between unrelated
tasks.** Claude Code's own notice says `auto` moved to 400K "to lower the cost of
long sessions", and Anthropic ran its Opus 5.6 Terminal-Bench scores with compaction
near 1M (system card §8.5–8.6). Measured 2026-12-25 on Opus 5.6 (`high`, Bedrock, three
synthetic sessions of 820–855K tokens), asking about earlier decisions, command
output and file details:

| Session | Correct |
|---------|---------|
| Kept whole | 160/160, and all three rules from the first message still followed |
| Compacted twice at ~370K | 155/160 — the 5 misses were details from files read early |

That is recall, not coding quality, and the official docs still warn that accuracy
degrades as context grows. Compaction keeps user messages well; put facts that must
survive it in a file.

### Switching models mid-session

A thinking block can be read only by certain models, and every switch starts a
fresh prompt cache. Within the lineup, on every platform:

| Reasoning written by | Still read after switching to |
|----------------------|-------------------------------|
| Fable 5.2 | Opus 5.6 |
| Opus 5.6 | nothing else — Opus 5.6 only |
| Sonnet 5.6 | Opus 5.6 |
| Haiku 5.5 | Fable 5.2, Opus 5.6, Sonnet 5.6 |

So **moving to Opus 5.6 keeps the reasoning; leaving it drops the reasoning.**

- *Fable → Opus* or *Sonnet → Opus*: switch in the same session.
- *Opus → Fable*, *Opus → Sonnet*, *Sonnet → Fable*, *Fable → Sonnet*: write a
  handoff summary first (what was tried, what failed and why), preferably into a
  fresh session.
- A per-call `model: "fable"` Agent invocation is its own conversation, so it's
  unaffected.

### Refusals and fallback

Opus 5.6, Sonnet 5.6 and Fable 5.2 run safety classifiers; a decline returns HTTP
200 with `stop_reason: "refusal"` and a `stop_details` category: `bio`, `cyber`,
`cryptanalysis`, `frontier_llm`, `reasoning_extraction`, `general_harms`. Both 5.6
models decline more than earlier ones in biology, and in cryptography and math
research that could indirectly help break deployed ciphers; Opus 5.6 also declines
some requests about LLM pretraining research.

What happens next in this harness (Bedrock, pins naming the current lineup; from
the Claude Code docs, not measured):

- **Opus and Sonnet sessions: the refusal stands.** Their fallback targets are
  earlier generations, and on Bedrock Claude Code uses the pinned ID instead —
  the same model.
- **Fable sessions: the request re-runs on the pinned Opus 5.6, and the session
  stays there.** Return with `/model fable`.
- A refused subagent request with no fallback fails with `Agent terminated early
  due to an API error`. Rephrase, narrow the material it reads, or go sideways to
  Codex.
- `reasoning_extraction` is never retried anywhere: don't write prompts that ask
  the model to reproduce its reasoning in the response; read summarized thinking.
- Application code on the Claude API can opt in to server-side fallback — see
  `skills/claude-api`.

Behavioral deltas that affect agent prompts:

- **Opus 5.6** (official "Prompting Claude Opus 5.6"; Claude Code builds its own
  prompts, so add wording only where the behavior shows up) — cautious: it can
  pause over a minor side effect, or treat another agent's warning as a rule and
  leave the work unfinished. Briefs state what is already approved and what "done"
  means. It can read more than a research task needs, may start calling tools
  before it states a plan, and spends long on slow tests and builds — split
  independent suites and run them in parallel. It writes more concisely,
  occasionally too tersely for a full record: ask for the complete list when the
  output *is* the record. Asked for only a number at `low`/`medium`, it sometimes
  miscalculates — let it show the working or use a tool. It also checks its own work
  more than Opus 5.5 did; `rules/common/coding-style.md` (작업 범위와 검증량) caps
  that, and tells it to verify another agent's objection instead of stopping.
- **Fable 5.2** (official "Prompting Claude Fable 5.2"; the working rules are in
  the `fable-mode` skill) — start at `high`: most of the gain is there, `xhigh`
  only where a gain was measured. A prompt line asking it to think less does not
  work at `medium` and above; lower the effort instead. It can end a turn with
  work still owed (more at `low`/`medium`), goes quiet during long tool runs,
  and follows instructions closely: a rule containing "never" is treated as
  absolute, hard style limits make its prose choppy, and stacked cautions from
  memory or notes make it ask for approvals it doesn't need — write scoped rules
  with their reason. It reads code ownership from the prompt: unowned or
  someone else's code gets additive changes, "you own this" gets consolidation
  plus unrequested changes. How much it delegates depends on the harness; this
  one invites delegation, so it delegates readily — and **a subagent with no
  model of its own inherits Fable** (see Multi-Agent Orchestration). Do not show
  it a token budget in prompts. The `coding-style.md` Tool Use lines were
  written for Fable 5.1 (whole-file rewrites, one tool call per turn); they are
  harmless on 5.2 and stay until measured otherwise.
- **Sonnet 5.6** (official "Prompting Claude Sonnet 5.6") — start at `medium`;
  `low` is the cost lever, `max` is the last resort. It can stop to ask, make changes or send messages nobody asked
  for, and leave important details out of its report; the `subagent:budget` brief
  counters all three. Measured 2026-12-25 with that brief: 6/6 reports named every
  changed file, the unrelated failing test, the skipped test, and what was left
  alone — so the brief was not changed for 5.6. On web research it can keep searching until the context overflows,
  mostly at `max`. It follows formatting instructions closely, and it can lose
  full file paths when a long conversation is compacted — keep paths in a file.
- **Haiku 5.5** — first Haiku with effort (default `medium`). At `low` in long
  agent prompts it skips searches and checks and stops early; `docs-lookup`
  pins `medium`. Give it today's date and an explicit "versions and
  'latest' may have changed — look them up" line when it searches (`docs-lookup`
  has one). Strong baseline judgment but rarely invokes skills unprompted —
  safety-critical skills lead their description with "Use before …". Treats
  user text inside `tool_result` as untrusted; omit `temperature`/`top_p`/`top_k`.
- Opus 5.6 / Fable 5.2: both delegate readily in this harness — orchestrator
  prompts state when NOT to spawn, and what a subagent costs.

## Task → Model

| Task | Model | Why |
|------|-------|-----|
| Exploration / file search | `haiku` | Fast, cheap, enough to locate code |
| Single-file / mechanical edits | `haiku` | Clear instructions, low blast radius |
| Doc scaffolding / codemaps | `haiku` | Structure is simple |
| Everyday coding in the main session | `opus` | The default: it decides while it builds |
| Multi-file implementation from a settled spec | `sonnet` | Closed box — half the price per token |
| Refactors with a stated target shape | `sonnet` | Holds moderate context, reliable diffs |
| PR / code review | `opus` + Codex | The last look before a merge; `/cross-review` runs `code-reviewer` (Opus) and Codex side by side |
| Implementing a fix whose cause + remedy are already known | `sonnet` | Nothing left to reason about — just apply it |
| Scanning input against a supplied rubric / taxonomy | `sonnet` | Lookup against given criteria, not open judgment |
| Rewriting / polishing spans already flagged by a detector | `sonnet` | The what-to-fix decision is upstream |
| Complex architecture | `opus` | Needs deep reasoning |
| Diagnosing a cause that is *not* yet known | `opus` | Open search space; wrong guess costs a whole cycle |
| Security analysis | `opus` | Can't afford a missed vuln |
| Ambiguous / underspecified work | `opus` | Reasoning about intent |
| Debugging system-wide bugs | `opus` | Must hold the whole system in mind |
| Drawings, screenshots, 3D, or mouse-driven screen work | `opus` | Its clearest lead over Opus 5.5, and it held up against Fable 5.2 (Anthropic, "Getting the most out of Opus 5.6", 2026-12-21). Attach the image instead of describing it |
| Overnight / long-horizon autonomous runs | `opus` at `xhigh` | Raise effort before tier; move the run to `fable` if Opus stalls or the miss is expensive |
| Final adversarial verify on high-stakes output | `opus` at `xhigh`/`max` | Deep judge when a miss is expensive |
| A hard or complex problem Opus could not solve (two failed attempts or a loop at raised effort) | `fable`, solo session | The tier above Opus: it works the core itself at `high`, with a handoff of what was tried |
| Days of unattended work, or leading a large team of agents | `fable` | Anthropic's pick for both (same post). A team past 3 agents runs in Orca `orchestration`, with the Fable session as coordinator |
| Planning and judging work that spans several tiers | `fable` as orchestrator | Fable's output goes to plan, briefs and verdicts; execution runs on `opus`/`sonnet`/`haiku` |
| Unrecoverable-miss gate where the Opus verdict is not trusted | `fable`, one call | Pay 2× for the single judging call, not the pipeline |
| Independent cross-family second opinion | **Codex** | Different model family — catches what re-prompting Claude cannot (see below) |

**Default to Opus 5.6** — the main session, and any work whose shape is still
open. Then route down by the box, not by importance: hand a piece to **Sonnet
5.6** once its spec, rubric or cause is settled, and to **Haiku 5.5** when it is
deterministic and low-risk. Bring a Sonnet piece back to Opus when its first
attempt fails or it turns out to need a decision. Past Opus, raise **effort**
first (`high` → `xhigh`), then go to **`fable`** when Opus still fails, then take a
**cross-family** opinion from Codex.

### Fable 5.2 roles

Fable is the model for what Opus cannot do, and the one that directs the others.
It is never the default worker: at 2× Opus per token its output is spent on
reasoning, plans and verdicts.

| Role | Enter when | How |
|------|-----------|-----|
| **Solo solver** | Opus failed twice or loops on the same hard problem at raised effort; or the work is demanding, long-horizon, and a miss is expensive | A Fable session (`/model fable`, ideally fresh, with a handoff). Fable works the core itself; it delegates only broad search and the fix once the cause is known |
| **Orchestrator** | The work splits into pieces that suit different tiers, or the plan and the final judgment are the hard part | The Fable main thread plans, briefs, and judges; pieces run on tiered agents with an explicit model, at most 3 at once. Past that, Orca `orchestration` with this session as coordinator |
| **Final judge** | One unrecoverable-miss gate (production migration, security sign-off, meaning-preservation verdict) | A single Agent call with `model: "fable"` from an Opus/Sonnet session, or a `fork` on a Fable session |

Which mode a Fable session uses is decided per task — solo when the pieces
depend on each other's reasoning, orchestration when each piece has a done
criterion you can write down, mixed when there is one hard core plus specified
execution. The decision table, the Fable 5.2 operating rules (effort, finishing
the whole task, approvals, code ownership, progress updates, reports), and the
delegation brief are in **`skills/fable-mode/`**, which a Fable session loads
before planning or delegating. Measured 2026-11-15 with `npm run eval:skills`
on Fable 5.2: the skill fired and passed 3/3 on the orchestration and solo
cases (0/3 without it); on Opus the escalation case passed 2/2 (0/2 without).

## Agent Class → Model

### The deciding question: is the box open or closed?

Reasoning depth only pays when the *shape of the answer* is undecided. If the
criteria, the diagnosis, or the fix is already given and the agent's job is to
execute against it, Opus burns thinking tokens on a problem that has no search
space left. That's the single most common waste in the fleet.

**Closed box → `sonnet`.** The rubric/taxonomy/spec is supplied, the cause is
known, the output format is fixed:

- Scan input against a supplied checklist or taxonomy → structured report
- Rewrite/polish spans a detection report already flagged
- Implement a fix whose cause and remedy are already established
- Build/type-error repair, codemods, mechanical integration, PR/CHANGELOG drafting
- Write to a given outline in a given voice

**Open box → `opus`.** The answer's shape is genuinely undetermined, or a miss
is expensive and unrecoverable:

- Design decisions: what should exist, how it should be structured (built-in `Plan` with `model: "opus"`)
- Diagnosis when the cause is *not* yet known (system-wide debugging, stuck loops)
- Judging whether meaning/fact survived a transformation — an open-ended
  equivalence call over arbitrary content (`tech-fidelity-auditor`; `humanize-finalizer` in the im-not-ai plugin)
- Finding what the taxonomy *doesn't* cover yet (`doc-clarity-reviewer`,
  taxonomist/gap-analyzer agents)
- Code review before a merge (`code-reviewer`), security and adversarial review, ambiguous requirements
- Multi-source synthesis with no fixed answer shape (`deep-researcher`)

**`haiku`** — mechanical, high-frequency: `docs-lookup` and any future
search/scaffold worker.

### Two traps

1. **"It's an important pipeline, so `opus` everywhere."** Importance is not
   reasoning depth. A detector reading a 40-pattern taxonomy is doing lookup, not
   reasoning — `sonnet`. Uniform-`opus` pipelines are how a 5-stage flow costs 5×
   what it needs to.
2. **"It's just a fix, so `sonnet`."** True only once the cause is *established*.
   Finding the cause is open-box work; applying the known fix is closed-box.
   Split the stages rather than tiering the whole thing up.

When the two axes disagree — closed box but an expensive miss — the miss wins.
Pick by *worst-case* cost of a wrong answer, not the average. A reviewer that
gates a merge is `opus` even if most reviews are easy.

**`fable` is not a standing assignment.** Fleet frontmatter stays within
`haiku`/`sonnet`/`opus`: a tier in frontmatter runs on every call, and Fable is
chosen per problem. Reach it by session (`/model fable`), per call (a
`model: "fable"` override on one Agent invocation), or a `fork` when the
session already runs Fable.

## Multi-Agent Orchestration

**Where orchestration runs** (see CLAUDE.md → Orca Integration): there are two
layers. *In-session* — one main thread that plans, delegates to at most 3 leaf
subagents at a time, and judges — runs in Claude Code, led by Fable 5.2 when
the session is on Fable (`fable-mode` skill). *Across worktrees* — fan-out past
3, task DAGs, blocking waits — runs in **Orca `orchestration`**, always. Orca owns the worktrees, terminals, and blocking
waits, and two coordinators over one work set is the failure mode to avoid. The
`Workflow` tool is off globally (`~/.claude/settings.json`:
`enableWorkflows: false`, `ultracode: false`) — if in-context fan-out is ever
needed outside Orca, flip that key instead of reviving an environment branch.
The tiering rules below apply to whatever does the spawning.

**A single subagent call is not orchestration.** Default to `fork`
(`subagent_type: "fork"`): it inherits the parent's system prompt,
tools, model, and history, so the harness comes along for free and the prompt
cache is shared. Use a cold agent from `agents/` only when you want a *different*
tier or a narrower tool set — and then declare what it needs in `skills:`
frontmatter, because a cold agent inherits CLAUDE.md and `rules/` but not skill
bodies.

- Orchestrate on `opus`, the default session. When
  the session runs **Fable 5.2, Fable is the orchestrator**: it plans, writes
  the briefs, verifies what comes back, and makes the final call (Anthropic:
  early testers "had good results with Claude Fable 5.2 as the planner and
  orchestrator for other models").
- **Subagents inherit the session model unless one is set.** Measured
  2026-11-15 on a Fable session: `general-purpose` and the built-in `Explore`
  with no `model` both ran on Fable; an agent with `model:` frontmatter
  (`code-reviewer` → Sonnet) and a call with `model: "sonnet"`/`"haiku"` ran on
  that tier. A subagent that only answers "OK" cost about $0.40–0.50 on
  inherited Fable, $0.11 on Sonnet, and $0.005 as `Explore` + Haiku (mostly the
  system-prompt cache write). So on a Fable session every delegation names a
  tiered agent or passes `model`; `fork` (always inherits) is for pieces that
  need this conversation's context.
- Fan-out workers on the cheapest model sufficient for their leaf task —
  usually `haiku` for search/extract, `sonnet` for edits.
- Adversarial verify / judge stages on `opus` — that's where reasoning depth
  pays for itself. Where a missed defect is very expensive (security gate,
  production migration), run `opus` at `xhigh`/`max` **and** add a Codex axis;
  two model families disagreeing is a stronger signal than one model retried.
- **Tier per stage, not per pipeline.** A detect → fix → judge flow is
  `sonnet` → `sonnet` → `opus`, not `opus` × 3. Tiering the whole pipeline to its
  hardest stage is the default failure mode; the closed/open box test above is
  applied stage by stage.
- Opus 5.x and Fable delegate to subagents readily in this harness — state
  explicitly when NOT to spawn (single-file reads, sequential steps, anything
  cheaper to do than to brief).
- Effort routing inside a tier is cheaper than jumping tiers: `low` for
  mechanical workers, `high` for open-box judges, `xhigh`/`max` only for the
  hardest verify/judge stages where a quality gain has been measured (docs:
  *"Reserve xhigh and max for work where you've measured a quality gain"*).
  Level names are model-relative and do not transfer between generations.

## Fast Mode

**Not usable here.** Fast mode for Opus 5.6 exists only on Google Cloud
($8/$40). On the Claude API it runs Opus 5.5 ($8/$40) or Fable 5.2 ($16/$80), so
`/fast` on an Opus session would step back a generation, and `availableModels`
refuses that. Amazon Bedrock has no fast mode at all. For lower latency, lower the
effort or hand a closed-box piece to `sonnet`.

## Cross-Model: Codex

Up-escalation ends at Fable 5.2; past it the remaining axis is **sideways**: a
different model family. Sideways is also the *right* move — regardless of tier —
whenever the value is independence rather than depth, because a higher Claude
still shares Claude's blind spots. Route to the OpenAI Codex CLI via the codex
plugin (`codex:rescue` skill / `codex:codex-rescue` agent — install per
`docs/plugin.md`). Treat its output as a proposal to verify, never as ground truth.

### When to hand a subagent to Codex

Codex earns the handoff where **independence** or **grind** is the value, not
where harness-specific context is. Delegate to Codex when:

| Situation | Why Codex over another Claude subagent |
|-----------|----------------------------------------|
| Adversarial review of Claude-authored code | Claude reviewing Claude shares blind spots — same training, same failure modes. A second family is the only way to break correlation |
| Tie-break after two Claude attempts disagree | A third Claude opinion correlates with the first two; Codex doesn't |
| Large mechanical edits (rename across N files, codemod) | Offloads grind without spending Opus context; verify the diff after |
| Second diagnosis when Claude is stuck in a loop | Fresh framing beats re-prompting the model that got stuck |

Keep on a Claude subagent when the task needs harness context (rules, skills,
workload tags, project conventions), tool orchestration, or Korean-language
output — Codex starts cold on all of it.

**The rule that makes this pay off:** never let Codex be the *only* reader of
something that matters. Its value is as a disagreeing second voice; a finding
only Codex reports still needs Claude to confirm against the actual code, and
findings both families flag independently are the high-confidence ones.

**Review model: CLI default.** 2-way cross review (`/cross-review`) does not pin
the Codex axis — `codex exec` runs without `--model`, so the local CLI's
configured default applies. Name the actual model in the report. Change the
default in the Codex CLI config, not in the command.
