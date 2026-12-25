---
name: claude-api
description: Anthropic Claude API patterns for Python and TypeScript. Covers Messages API, streaming, tool use, vision, extended thinking, batches, prompt caching, and Claude Agent SDK. Use when building applications with the Claude API or Anthropic SDKs.
origin: harness
workloads: [ai]
---

# Claude API

Build applications with the Anthropic Claude API and SDKs.

## When to Activate

- Building applications that call the Claude API
- Code imports `anthropic` (Python) or `@anthropic-ai/sdk` (TypeScript)
- User asks about Claude API patterns, tool use, streaming, or vision
- Implementing agent workflows with Claude Agent SDK
- Optimizing API costs, token usage, or latency

## Model Selection

| Model | ID | Best For |
|-------|-----|----------|
| Opus 5.6 | `claude-opus-5-6` | **Default.** Complex reasoning, architecture, agentic coding — $4/$20, cache read 0.05×, default effort `medium`, 1M ctx, 128k out. Requires 30-day data retention |
| Sonnet 5.6 | `claude-sonnet-5-6` | Well-specified work at half the price — $2/$10, cache read 0.05×, default effort `medium`, 1M ctx, 128k out |
| Haiku 5.5 | `claude-haiku-5-5` | High-volume, latency-sensitive: classification, extraction, routing, subagents — $0.10/$0.50 for prompts up to 100k tokens, $0.50/$2.50 above; default effort `medium` |
| Fable 5.2 | `claude-fable-5-2` | Demanding reasoning and long-horizon agentic work; planner/orchestrator for other models — $8/$40, cache read 0.025× ($0.20), default effort `high`, 1M ctx, 128k out. Move here when Opus 5.6 at higher effort still falls short. Requires 30-day data retention |

**Use only these four.** Earlier generations are not used in new code; they appear in this skill only where the API names them, such as the refusal-fallback targets. IDs are pinned snapshots — no date suffix exists or is needed.

**Set `effort` explicitly and re-sweep on migration.** Start at `medium` on Opus 5.6 and Sonnet 5.6. Level names don't mean the same amount of thinking from one generation to the next. Raise the level only for a measured gain; on Sonnet, `low` checks its work less, and `max` can spend many more tokens for nothing.

**Leave room in `max_tokens`.** Thinking is always on and counts toward the limit even when it isn't returned, so a tight cap can cut the answer off or return none. Agentic coding: 128000 with streaming. `xhigh`/`max`: at least 64000. Elsewhere 16000 is a safe floor.

### Request rules on Opus 5.6 / Sonnet 5.6

The first four rows were sent to both models on 2026-12-25 (through Bedrock); the rest are from the official migration guides. Fable 5.2 follows the same rules unless noted.

| In the request | Result | Do instead |
|--------|-----------|-----|
| `tool_choice` `{"type":"any"}` / `{"type":"tool",...}` | 400 | Keep `auto`; add `strict: true` (strict tool use) or use structured outputs; say in the prompt when a tool applies. Handle an answer without a tool call |
| `thinking` of type `disabled`, `between_tools`, or `enabled` with `budget_tokens` | 400 | Omit `thinking` or send `{"type":"adaptive"}`; lower `effort` to think less. (Haiku 5.5 still accepts `disabled` at `high` effort or below) |
| `temperature` / `top_p` / `top_k`; assistant prefill | 400 (Haiku 5.5 too) | Omit them — newer API versions reject even default values. Steer via prompt or structured outputs |
| Nonstandard schema keywords such as `nullable` in structured outputs or strict tools | 400 | Plain JSON Schema: `"type": ["integer", "null"]` |
| Thinking blocks sent back after an earlier message, `system`, or `tools` changed | 400 `bound to a different conversation` | Keep history **append-only**, empty thinking blocks included. Add instructions or tools through mid-conversation system messages. A changed MCP tool list fails the same check. Beta `thinking-binding-controls-2026-08-01` + `thinking.block_binding.prefix_mismatch_behavior: "drop_block"` drops the blocks instead |
| `computer_20251124` | 400, on Bedrock too | `computer_toolset_20260801` |
| MCP connector server name with other characters (`localhost:8080`) | 400 | ASCII letters, digits, hyphens, underscores |
| Advisor tool with an older advisor | 400 | Fable 5.2 executor → Fable 5.2 advisor; Sonnet 5.6 executor → Sonnet 5.6 or above (in new conversations — it edits `tools`) |
| `output-300k-2026-03-24` batch header | No effect | Keep batch `max_tokens` within 128k |

In the response:

- `stop_reason: "schema_enforcement_failed"` — rare schema mismatch (Bedrock returns an error). Check the stop reason before parsing JSON or running a strict tool call.
- Select blocks by `type`, never by position. Text between tool calls arrives as `thinking` blocks, empty at the default `display: "omitted"`; `display: "updates"` (beta `thinking-display-updates-2026-08-18`) returns readable progress notes.
- `display: "summarized"` returns each summary *after* the reasoning ends. While the model thinks, an empty `thinking_delta` arrives about once a second — reset idle timeouts on any event.
- To show progress while it thinks, send the `thinking-token-count-2026-05-13` beta header: `thinking_delta` events gain `estimated_tokens`, the count since the last estimate or `null`. Sum them for a running total; bill from `usage`.

**Switching models in a conversation:** Opus 5.6 reads its own thinking blocks and those of Sonnet 5.6, Haiku 5.5 and Fable 5.2. Its own blocks are read by no other model; Sonnet 5.6's only by Opus 5.6 and itself. Keep sending the full history — unreadable blocks are dropped, not rejected. Blocks also work only in the account that produced them.

**Betas:** per-message effort — a `role: "system"` message carrying `output_config.effort` (beta `mid-conversation-output-config-2026-07-01`) changes depth without a cache miss, whereas changing top-level `effort` invalidates the cache; turn-scoped system messages via `clear_at: "next_user_message"` (beta `mid-conversation-system-clear-at-2026-08-21`); inline tool definitions in system messages (`inline-tools-2026-09-15`); compaction on demand (`compact-2026-09-04`) — give the summary at least 16000 `max_tokens`, 64000 at `xhigh`/`max`. Minimum cacheable prompt is 512 tokens.

**Refusals:** a safety classifier returns HTTP 200 with `stop_reason: "refusal"` and a category in `stop_details`: `bio`, `cyber`, `cryptanalysis`, `frontier_llm`, `reasoning_extraction`, `general_harms`. Don't prompt a model to write its reasoning into the response; read `display: "summarized"` thinking instead. Server-side `fallbacks` (beta, not on Bedrock) accepts Opus 5.6 → `claude-opus-5-5`, `claude-opus-5`, `claude-opus-4-8`; Sonnet 5.6 → `claude-sonnet-5-5`, `claude-sonnet-5`; Fable 5.2 → `claude-fable-5-1`, `claude-opus-5`, `claude-opus-4-8`. It never retries `reasoning_extraction` or `general_harms`.

**Fast mode:** Opus 5.6 on Google Cloud only ($8/$40) — `speed: "fast"` elsewhere is an error. Fable 5.2 at $16/$80 (Claude API, Google Cloud, Foundry — not Bedrock).

**Prompts:** run the existing prompt first and add wording only for a behavior you see; the official "Prompting Claude Opus 5.6" / "Sonnet 5.6" / "Fable 5.2" pages list tested wording. What to look for — Opus 5.6: pauses over minor side effects, reads more than a research task needs, too terse for a full record, wrong arithmetic when asked for only a number at `low`/`medium`. Sonnet 5.6: stops to ask, unrequested changes, reports that omit failures or assumptions. Fable 5.2: ends a turn with work still owed at `low`/`medium`.

## Python SDK

### Installation

```bash
command -v uv >/dev/null || curl -LsSf https://astral.sh/uv/install.sh | sh
uv add anthropic
```

### Basic Message

```python
import anthropic

client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from env

message = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    messages=[
        {"role": "user", "content": "Explain async/await in Python"}
    ]
)
# Claude 5 models may open with a thinking block — select by type, not position
print(next(b.text for b in message.content if b.type == "text"))
```

### Streaming

```python
with client.messages.stream(
    model="claude-opus-5-6",
    max_tokens=16000,
    messages=[{"role": "user", "content": "Write a haiku about coding"}]
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

### System Prompt

```python
message = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    system="You are a senior Python developer. Be concise.",
    messages=[{"role": "user", "content": "Review this function"}]
)
```

## TypeScript SDK

### Installation

```bash
npm install @anthropic-ai/sdk
```

### Basic Message

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env

const message = await client.messages.create({
  model: "claude-opus-5-6",
  max_tokens: 16000,
  messages: [
    { role: "user", content: "Explain async/await in TypeScript" }
  ],
});
// Claude 5 models may open with a thinking block — select by type, not position
const text = message.content.find((b) => b.type === "text");
console.log(text?.type === "text" ? text.text : "");
```

### Streaming

```typescript
const stream = client.messages.stream({
  model: "claude-opus-5-6",
  max_tokens: 16000,
  messages: [{ role: "user", content: "Write a haiku" }],
});

for await (const event of stream) {
  if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
    process.stdout.write(event.delta.text);
  }
}
```

## Tool Use

Define tools and let Claude call them:

```python
tools = [
    {
        "name": "get_weather",
        "description": "Get current weather for a location",
        "input_schema": {
            "type": "object",
            "properties": {
                "location": {"type": "string", "description": "City name"},
                "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
            },
            "required": ["location"]
        }
    }
]

message = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    tools=tools,
    messages=[{"role": "user", "content": "What's the weather in SF?"}]
)

# Handle tool use response
for block in message.content:
    if block.type == "tool_use":
        # Execute the tool with block.input
        result = get_weather(**block.input)
        # Send result back
        follow_up = client.messages.create(
            model="claude-opus-5-6",
            max_tokens=16000,
            tools=tools,
            messages=[
                {"role": "user", "content": "What's the weather in SF?"},
                {"role": "assistant", "content": message.content},
                {"role": "user", "content": [
                    {"type": "tool_result", "tool_use_id": block.id, "content": str(result)}
                ]}
            ]
        )
```

## Vision

Send images for analysis:

```python
import base64

with open("diagram.png", "rb") as f:
    image_data = base64.standard_b64encode(f.read()).decode("utf-8")

message = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    messages=[{
        "role": "user",
        "content": [
            {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": image_data}},
            {"type": "text", "text": "Describe this diagram"}
        ]
    }]
)
```

## Adaptive Thinking

Always on for Opus 5.6, Sonnet 5.6 and Fable 5.2: the model decides whether and how much
to think. Control depth with `output_config.effort`:

```python
message = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    thinking={"type": "adaptive", "display": "summarized"},  # display: default is "omitted" (empty thinking text)
    output_config={"effort": "high"},  # low | medium | high | xhigh | max
    messages=[{"role": "user", "content": "Solve this math problem step by step..."}]
)

for block in message.content:
    if block.type == "thinking":
        print(f"Thinking: {block.thinking}")
    elif block.type == "text":
        print(f"Answer: {block.text}")
```

## Prompt Caching

Cache large system prompts or context to reduce costs:

```python
message = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    system=[
        {"type": "text", "text": large_system_prompt, "cache_control": {"type": "ephemeral"}}
    ],
    messages=[{"role": "user", "content": "Question about the cached context"}]
)
# Check cache usage
print(f"Cache read: {message.usage.cache_read_input_tokens}")
print(f"Cache creation: {message.usage.cache_creation_input_tokens}")
```

An entry lives 5 minutes, counted from the start of the request that last used it. If an agent often waits longer than that on commands or tests, set `"cache_control": {"type": "ephemeral", "ttl": "1h"}`. The write then costs 2× base input instead of 1.25×, so compare both on real runs.

## Batches API

Process large volumes asynchronously at 50% cost reduction:

```python
import time

batch = client.messages.batches.create(
    requests=[
        {
            "custom_id": f"request-{i}",
            "params": {
                "model": "claude-opus-5-6",
                "max_tokens": 16000,
                "messages": [{"role": "user", "content": prompt}]
            }
        }
        for i, prompt in enumerate(prompts)
    ]
)

# Poll for completion
while True:
    status = client.messages.batches.retrieve(batch.id)
    if status.processing_status == "ended":
        break
    time.sleep(30)

# Get results
for result in client.messages.batches.results(batch.id):
    content = result.result.message.content
    print(next(b.text for b in content if b.type == "text"))
```

## Claude Agent SDK

Build multi-step agents:

```python
# Note: Agent SDK API surface may change — check official docs
import anthropic

# Define tools as functions
tools = [{
    "name": "search_codebase",
    "description": "Search the codebase for relevant code",
    "input_schema": {
        "type": "object",
        "properties": {"query": {"type": "string"}},
        "required": ["query"]
    }
}]

# Run an agentic loop with tool use
client = anthropic.Anthropic()
messages = [{"role": "user", "content": "Review the auth module for security issues"}]

while True:
    # Thinking counts toward max_tokens: a low cap cuts long turns off. Large limits need streaming.
    with client.messages.stream(
        model="claude-opus-5-6",
        max_tokens=128000,
        tools=tools,
        messages=messages,
    ) as stream:
        response = stream.get_final_message()
    # Opus 5.6 can pause over a minor side effect with work still owed — in
    # unattended loops, check a task checklist before breaking and cap automatic
    # continuations at 2-3.
    if response.stop_reason != "tool_use":  # end_turn, refusal, max_tokens, ...
        break
    # Handle tool calls and continue the loop
    messages.append({"role": "assistant", "content": response.content})
    # ... execute tools and append tool_result messages
```

## Cost Optimization

| Strategy | Savings | When to Use |
|----------|---------|-------------|
| Prompt caching | Up to 90% on cached tokens (95% on Opus 5.6 and Sonnet 5.6, 97.5% on Fable 5.2) | Repeated system prompts or context |
| Batches API | 50% | Non-time-sensitive bulk processing |
| Haiku instead of Sonnet | ~95% (Haiku 5.5 $0.10/$0.50 up to 100k prompt tokens vs Sonnet 5.6 $2/$10) | Simple tasks, classification, extraction |
| Lower `effort` | Variable | Routine or latency-sensitive calls. Not a tighter `max_tokens` — that can return an empty answer |
| Streaming | None (same cost) | Better UX, same price |

## Error Handling

```python
import time

from anthropic import APIError, RateLimitError, APIConnectionError

try:
    message = client.messages.create(...)
except RateLimitError:
    # Back off and retry
    time.sleep(60)
except APIConnectionError:
    # Network issue, retry with backoff
    pass
except APIError as e:
    print(f"API error {e.status_code}: {e.message}")
```

## Environment Setup

```bash
# Required
export ANTHROPIC_API_KEY="your-api-key-here"

# Optional: set default model
export ANTHROPIC_MODEL="claude-opus-5-6"
```

Never hardcode API keys. Always use environment variables.
