---
name: prompt-optimizer
description: >-
  Turn a draft prompt into a ready-to-paste prompt for this harness: find the gaps,
  match harness components (commands/skills/agents), and pick the workflow and model.
  Advisory role only — never executes the task itself.
  TRIGGER when: user says "optimize prompt", "improve my prompt",
  "how to write a prompt for", "help me prompt", "rewrite this prompt",
  "프롬프트 개선", "프롬프트 최적화", "프롬프트 어떻게 써", "이 프롬프트 다듬어줘".
  DO NOT TRIGGER when the user wants the task executed ("just do it", "그냥 해줘"),
  or says "코드 최적화", "성능 최적화", "optimize performance", "optimize this code".
origin: community
metadata:
  author: YannJY02
  version: "2.0.0"
workloads: [ai]
---

# Prompt Optimizer

**Write a better prompt. Never do the task it describes.** No code, no new files, no commands that change anything — reading the project to fill in context is fine. If the user asks to run it, say that this skill only writes prompts and that a normal request will run it.

## Steps

1. **Read the project**, if there is one: `CLAUDE.md`, the manifest (`package.json`, `pyproject.toml`, `Cargo.toml`), and one existing file close to the change. Put the real stack, paths and conventions into the prompt.
2. **Find the gaps**: target files, acceptance criteria, failure cases, auth and input validation, tests, schema changes, what must not change. Answer what the project answers. For the rest, pick a sensible default and mark it as an assumption. **Always deliver the prompt in this reply**: a prompt with marked assumptions is easier to correct than a list of questions. With no project to read, have the prompt tell the session that runs it to find the paths and conventions first.
3. **Make it deeper, not bigger.** Add what changes the result and nothing that widens the scope: what an expert in this field would ask for that the draft leaves out; the rawest source to start from (the log, the recording, the schema, the query plan) instead of someone's summary of it; the evidence, other than the model's own word, that would show the result is right.
4. **Size the work** and choose components from the tables below.
5. **Write the prompt** in the user's language.

## What the prompt contains

- The goal and the reason, the current state, and decisions already made.
- Symptoms and facts apart from guesses. Label the user's theory of a cause as a guess to check: stated as a fact, it narrows the search to one place.
- Choices that a quick experiment can settle: have the run build and compare them, and recommend one. Choices of taste or product direction: list them for the user.
- Scope: files or areas to change, and what to leave alone.
- Done: the checks that must pass, with their commands. When there is a score, a failing test or a number to beat, give that and leave the method open — spelled-out steps rule out better approaches.
- How much to check: when to stop on a small fix; for something people will look at (page, chart, slides), a critique by a fresh subagent and another pass, two rounds at most.
- Inputs as they are: attach the sketch, screenshot or drawing instead of describing it. With several sources, ask what in them doesn't match.
- For a long run: the time limit, and whether anyone will answer questions.
- What is approved in advance, and what needs a question first.
- The form of the result.

Leave out role play, "think step by step", capitals and repeated MUSTs, and steps the model takes anyway. Depth is set with `/effort`, not with words.

## Size, workflow, model

| Size | Sign | Workflow | Model |
|---|---|---|---|
| Small | One file, clear instructions | A direct request | Opus 5.6 `high` |
| Medium | Several parts, one domain | `/plan` → test-first → review → the project's lint, type check and tests | Opus 5.6 `xhigh` |
| Large | Crosses domains, 5+ files | `/plan`, then one prompt per phase | Opus 5.6 `xhigh` |
| Epic | Several PRs or sessions | superpowers:brainstorming for the spec → superpowers:writing-plans per phase, one PR each; parallel worktrees with `orca-cli`; `/resume` between sessions | Opus 5.6 `xhigh` |

## Components by intent

| Intent | Commands | Skills | Agents |
|---|---|---|---|
| New feature | `/plan`, `/feature-dev`, `/cross-review` | superpowers:test-driven-development | code-explorer, code-reviewer |
| Bug fix, broken build | — | superpowers:systematic-debugging | code-explorer |
| Speed, memory, latency | — | measure-performance | — |
| Refactor | `/refactor-clean`, `/cross-review` | superpowers:verification-before-completion | code-explorer |
| Research | `/plan` | deep-research, documentation-lookup | deep-researcher, docs-lookup |
| Tests | — | superpowers:test-driven-development, e2e-testing | — |
| Review | `/cross-review` (Claude + Codex) | security-audit | code-reviewer, typescript-reviewer |
| Docs | — | tech-writer, readme-rule | — |
| Infrastructure | `/plan` | docker-patterns, deployment-patterns, aws-cloud | — |
| Design | `/plan` | superpowers:brainstorming | — |

## Components by stack

| Stack | Skills | Review |
|---|---|---|
| Python / FastAPI | fastapi-backend-best-practices | `/cross-review` |
| Python data | python-data-analysis, duckdb-patterns | `/cross-review` |
| Rust | rust-patterns | `/cross-review` (tests first with superpowers:test-driven-development) |
| TypeScript / React / Vite | frontend-patterns, vite-patterns | typescript-reviewer |
| Obsidian plugin | obsidian-plugin-develop | typescript-reviewer |
| Node.js backend | prisma-patterns, redis-patterns | typescript-reviewer |
| RDBMS | easy-rdbms:rdbms-modeling, easy-rdbms:postgres-guideline, easy-rdbms:mysql-guideline | easy-rdbms:rdbms-reviewer |
| MongoDB / DynamoDB | mongodb-guideline, dynamodb-guideline | `/cross-review` |
| AWS / Bedrock | aws-cloud, aws-bedrock, aws-finops | `/cross-review` |
| Android | android-development | `/cross-review` |
| Anything else | — | `/cross-review` |

Everything in these tables ships with the harness — use the names as they are, without checking, even if this session doesn't list them. Anything else must exist in `~/.claude/commands/_harness/`, `~/.claude/skills/` or `~/.claude/agents/_harness/` before you name it. There are no Go, Java, Kotlin server, Perl or C++ skills.

## Output

1. **진단** — up to five gaps in the draft and what each would cause.
2. **구성 요소** — command, skill, agent and model, one reason each.
3. **최적화된 프롬프트** — one fenced block, self-contained, ready to paste.
4. **짧은 버전** — two or three lines for someone who knows the harness.
5. **가정과 질문** — the defaults you chose, and what only the user can answer.

## Example

Draft: "주문 목록에 검색 붙여줘" (React + Vite + TanStack Query project)

```
주문 목록 화면(src/features/orders/OrderList.tsx)에 검색을 추가한다. 상담원이 주문번호나 고객명으로 바로 찾으려는 것이다.

범위
- 검색어는 URL 의 ?q= 에 둔다(새로고침·공유해도 유지). 기존 useOrders 쿼리에 파라미터로 넘긴다.
- 서버 API 와 다른 화면은 바꾸지 않는다. API 가 검색을 지원하지 않으면 구현하지 말고 알려 달라.
- 입력은 300ms 뒤 반영하고, 결과 없음·오류 상태를 보여 준다.

진행
1. /plan 으로 건드릴 파일과 순서를 확인받는다.
2. 테스트를 먼저 쓴다(superpowers:test-driven-development): 검색, 결과 없음, URL 복원.
3. 구현하고 typescript-reviewer 로 리뷰한다.
4. npm run lint, npm run typecheck, npm test 를 통과시킨다.

완료 기준: npm test 와 npm run typecheck 통과, 키보드만으로 검색과 지우기 가능.
미리 승인: 위 파일과 그 테스트의 수정. 새 의존성 추가는 먼저 물어본다.
```
