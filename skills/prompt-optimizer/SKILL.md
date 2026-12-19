---
name: prompt-optimizer
description: >-
  Analyze raw prompts, identify intent and gaps, match harness components
  (skills/commands/agents/hooks), and output a ready-to-paste optimized
  prompt. Advisory role only — never executes the task itself.
  TRIGGER when: user says "optimize prompt", "improve my prompt",
  "how to write a prompt for", "help me prompt", "rewrite this prompt",
  or explicitly asks to enhance prompt quality. Also triggers on Korean
  equivalents: "프롬프트 개선", "프롬프트 최적화", "프롬프트 어떻게 써",
  "이 프롬프트 다듬어줘". DO NOT TRIGGER when: user wants the task executed
  directly, or says "just do it" / "그냥 해줘". DO NOT TRIGGER when user says
  "코드 최적화", "성능 최적화", "optimize performance", "optimize this code" — those are
  refactoring/performance tasks, not prompt optimization.
origin: community
metadata:
  author: YannJY02
  version: "1.0.0"
workloads: [ai]
---

# Prompt Optimizer

Analyze a draft prompt, critique it, match it to harness ecosystem components,
and output a complete optimized prompt the user can paste and run.

## When to Use

- User says "optimize this prompt", "improve my prompt", "rewrite this prompt"
- User says "help me write a better prompt for..."
- User says "what's the best way to ask Claude Code to..."
- User says "프롬프트 개선", "프롬프트 최적화", "프롬프트 어떻게 써", "이 프롬프트 다듬어줘"
- User pastes a draft prompt and asks for feedback or enhancement
- User says "I don't know how to prompt for this"
- User says "how should I use the harness for..."

### Do Not Use When

- User wants the task done directly (just execute it)
- User says "코드 최적화", "성능 최적화", "optimize this code", "optimize performance" — these are refactoring tasks, not prompt optimization
- User says "just do it" or "그냥 해줘"

## How It Works

**Advisory only — do not execute the user's task.**

Do NOT write code, create files, run commands, or take any implementation
action. Your ONLY output is an analysis plus an optimized prompt.

If the user says "just do it", "그냥 해줘", or "don't optimize, just execute",
do not switch into implementation mode inside this skill. Tell the user this
skill only produces optimized prompts, and instruct them to make a normal
task request if they want execution instead.

Run this 6-phase pipeline sequentially. Present results using the Output Format below.

### Analysis Pipeline

### Phase 0: Project Detection

Before analyzing the prompt, detect the current project context:

1. Check if a `CLAUDE.md` exists in the working directory — read it for project conventions
2. Detect tech stack from project files:
   - `package.json` → Node.js / TypeScript / React / Next.js
   - `go.mod` → Go
   - `pyproject.toml` / `requirements.txt` → Python
   - `Cargo.toml` → Rust
   - `build.gradle` / `pom.xml` → Java / Kotlin (then check for `quarkus` in build file → Quarkus, or `spring-boot` → Spring Boot)
   - `Package.swift` → Swift
   - `Gemfile` → Ruby
   - `composer.json` → PHP
   - `*.csproj` / `*.sln` → .NET
   - `Makefile` / `CMakeLists.txt` → C / C++
   - `cpanfile` / `Makefile.PL` → Perl
3. Note detected tech stack for use in Phase 3 and Phase 4

If no project files are found (e.g., the prompt is abstract or for a new project),
skip detection and flag "tech stack unknown" in Phase 4.

### Phase 1: Intent Detection

Classify the user's task into one or more categories:

| Category | Signal Words | Example |
|----------|-------------|---------|
| New Feature | build, create, add, implement, 만들어, 구현, 추가 | "Build a login page" |
| Bug Fix | fix, broken, not working, error, 고쳐, 에러 | "Fix the auth flow" |
| Refactor | refactor, clean up, restructure, 리팩터링, 정리 | "Refactor the API layer" |
| Research | how to, what is, explore, investigate, 어떻게, 방법 | "How to add SSO" |
| Testing | test, coverage, verify, 테스트, 커버리지 | "Add tests for the cart" |
| Review | review, audit, check, 리뷰, 점검 | "Review my PR" |
| Documentation | document, update docs, 문서 | "Update the API docs" |
| Infrastructure | deploy, CI, docker, database, 배포, 데이터베이스 | "Set up CI/CD pipeline" |
| Design | design, architecture, plan, 설계, 아키텍처 | "Design the data model" |

### Phase 2: Scope Assessment

If Phase 0 detected a project, use codebase size as a signal. Otherwise, estimate
from the prompt description alone and mark the estimate as uncertain.

| Scope | Heuristic | Orchestration |
|-------|-----------|---------------|
| TRIVIAL | Single file, < 50 lines | Direct execution |
| LOW | Single component or module | Single command or skill |
| MEDIUM | Multiple components, same domain | Command chain + /quality-gate |
| HIGH | Cross-domain, 5+ files | /plan first, then phased execution |
| EPIC | Multi-session, multi-PR, architectural shift | /plan-prd → /plan per phase; parallel worktrees via Orca (`orca-cli`) |

### Phase 3: harness Component Matching

Map intent + scope + tech stack (from Phase 0) to specific harness components.

#### By Intent Type

| Intent | Commands | Skills | Agents |
|--------|----------|--------|--------|
| New Feature | /plan, /feature-dev, /code-review, /quality-gate | superpowers:test-driven-development, superpowers:verification-before-completion | planner, tdd-guide, code-reviewer |
| Bug Fix | /build-fix, /quality-gate | superpowers:systematic-debugging, superpowers:test-driven-development | tdd-guide, build-error-resolver |
| Refactor | /refactor-clean, /code-review, /quality-gate | superpowers:verification-before-completion | refactor-cleaner, code-reviewer |
| Research | /plan | deep-research, documentation-lookup | deep-researcher |
| Testing | /test-coverage | superpowers:test-driven-development, e2e-testing | tdd-guide, e2e-runner |
| Review | /code-review, /cross-review | security-audit | code-reviewer, security-reviewer |
| Documentation | /update-docs, /update-codemaps | tech-writer, readme-rule | doc-updater |
| Infrastructure | /plan, /quality-gate | docker-patterns, deployment-patterns, aws-cloud | devops, architect |
| Design (MEDIUM-HIGH) | /plan | — | planner, architect |
| Design (EPIC) | /plan-prd, /plan | architecture-decision-records | planner, architect |

#### By Tech Stack

| Tech Stack | Skills to Add | Agent / Command |
|------------|--------------|-------|
| Python / FastAPI | python-patterns, python-testing, fastapi-backend-best-practices | python-reviewer, fastapi-reviewer (/python-review, /fastapi-review) |
| Python data | python-data-analysis, duckdb-patterns, analysis-methodology | python-reviewer |
| Rust | rust-patterns, rust-testing | rust-reviewer, rust-build-resolver (/rust-review, /rust-build, /rust-test) |
| TypeScript / React / Vite | frontend-patterns, vite-patterns | typescript-reviewer |
| Obsidian plugin | obsidian-plugin-develop, frontend-patterns | typescript-reviewer |
| Node.js backend | prisma-patterns, redis-patterns | typescript-reviewer |
| RDBMS / MongoDB / DynamoDB | easy-rdbms plugin skills (rdbms-modeling, postgres-guideline, mysql-guideline), mongodb-guideline, dynamodb-guideline | easy-rdbms:rdbms-reviewer |
| AWS / Bedrock | aws-cloud, aws-bedrock, aws-finops | devops |
| Android | android-development (claude-android-skill) | code-reviewer |
| Other / Unlisted | (none — rules/common/coding-style applies) | code-reviewer |

The harness has no Go, Java, Kotlin, Swift, Perl, or C++ skills. For those stacks, recommend `code-reviewer`; do not name skills that are not installed.

### Phase 4: Missing Context Detection

Scan the prompt for missing critical information. Check each item and mark
whether Phase 0 auto-detected it or the user must supply it:

- [ ] **Tech stack** — Detected in Phase 0, or must user specify?
- [ ] **Target scope** — Files, directories, or modules mentioned?
- [ ] **Acceptance criteria** — How to know the task is done?
- [ ] **Error handling** — Edge cases and failure modes addressed?
- [ ] **Security requirements** — Auth, input validation, secrets?
- [ ] **Testing expectations** — Unit, integration, E2E?
- [ ] **Performance constraints** — Load, latency, resource limits?
- [ ] **UI/UX requirements** — Design specs, responsive, a11y? (if frontend)
- [ ] **Database changes** — Schema, migrations, indexes? (if data layer)
- [ ] **Existing patterns** — Reference files or conventions to follow?
- [ ] **Scope boundaries** — What NOT to do?

**If 3+ critical items are missing**, ask the user up to 3 clarification
questions before generating the optimized prompt. Then incorporate the
answers into the optimized prompt.

### Phase 5: Workflow & Model Recommendation

Determine where this prompt sits in the development lifecycle:

```
Research → Plan → Implement (TDD) → Review → Verify → Commit
```

For MEDIUM+ tasks, always start with /plan. For EPIC tasks, start with /plan-prd.

**Model recommendation** (include in output):

| Scope | Recommended Model | Rationale |
|-------|------------------|-----------|
| TRIVIAL-LOW | Sonnet 5.5 | Fast, cost-efficient for simple tasks |
| MEDIUM | Sonnet 5.5 | Best coding model for standard work |
| HIGH | Sonnet 5.5 (main) + Opus 5.5 (planning) | Opus for architecture, Sonnet for implementation |
| EPIC | Opus 5.5 (planning) + Sonnet 5.5 (execution) | Deep reasoning for multi-session planning |

**Multi-prompt splitting** (for HIGH/EPIC scope):

For tasks that exceed a single session, split into sequential prompts:
- Prompt 1: Research + Plan (check existing libraries and docs, then /plan)
- Prompt 2-N: Implement one phase per prompt (each ends with /quality-gate)
- Final Prompt: Integration test + /code-review across all phases
- Use /save-session and /resume-session to preserve context between sessions

---

## Output Format

Present your analysis in this exact structure. Respond in the same language
as the user's input.

### Section 1: Prompt Diagnosis

**Strengths:** List what the original prompt does well.

**Issues:**

| Issue | Impact | Suggested Fix |
|-------|--------|---------------|
| (problem) | (consequence) | (how to fix) |

**Needs Clarification:** Numbered list of questions the user should answer.
If Phase 0 auto-detected the answer, state it instead of asking.

### Section 2: Recommended harness Components

| Type | Component | Purpose |
|------|-----------|---------|
| Command | /plan | Plan architecture before coding |
| Skill | superpowers:test-driven-development | TDD methodology guidance |
| Agent | code-reviewer | Post-implementation review |
| Model | Sonnet 5.5 | Recommended for this scope |

### Section 3: Optimized Prompt — Full Version

Present the complete optimized prompt inside a single fenced code block.
The prompt must be self-contained and ready to copy-paste. Include:
- Clear task description with context
- Tech stack (detected or specified)
- /command invocations at the right workflow stages
- Acceptance criteria
- Verification steps
- Scope boundaries (what NOT to do)

Only name commands, skills, and agents that exist in this harness (see the tables above). If unsure, check `~/.claude/commands/_harness/`, `~/.claude/skills/`, and `~/.claude/agents/_harness/` before recommending one.

### Section 4: Optimized Prompt — Quick Version

A compact version for experienced harness users. Vary by intent type:

| Intent | Quick Pattern |
|--------|--------------|
| New Feature | `/plan [feature]. Implement test-first (superpowers:test-driven-development). /code-review. /quality-gate.` |
| Bug Fix | `Write a failing test for [bug] (superpowers:systematic-debugging). Fix to green. /quality-gate.` |
| Refactor | `/refactor-clean [scope]. /code-review. /quality-gate.` |
| Research | `Check existing libraries and docs for [topic]. /plan based on findings.` |
| Testing | `/test-coverage [module]. Use the e2e-runner agent for critical flows.` |
| Review | `/code-review. Then use security-reviewer agent.` |
| Docs | `/update-docs. /update-codemaps.` |
| EPIC | `/plan-prd "[objective]", then /plan per phase. Gate each phase with /quality-gate.` |

### Section 5: Enhancement Rationale

| Enhancement | Reason |
|-------------|--------|
| (what was added) | (why it matters) |

### Footer

> Not what you need? Tell me what to adjust, or make a normal task request
> if you want execution instead of prompt optimization.

---

## Examples

### Trigger Examples

- "Optimize this prompt for the harness"
- "Rewrite this prompt so Claude Code uses the right commands"
- "이 프롬프트 다듬어줘"
- "How should I prompt the harness for this task?"

### Example 1: Vague Korean Prompt (Project Detected)

**User input:**
```
사용자 로그인 페이지 만들어줘
```

**Phase 0 detects:** `package.json` with Next.js 15, TypeScript, Tailwind CSS

**Optimized Prompt (Full):**
```
프로젝트의 기존 기술 스택(Next.js 15 + TypeScript + Tailwind CSS)으로 사용자 로그인 페이지를 구현한다.

기술 요구사항:
- 프로젝트의 기존 컴포넌트 구조와 라우팅 규칙을 따른다
- 폼 검증은 프로젝트에서 이미 쓰는 방식을 사용한다(Zod/Yup/기타 사용 여부 확인)
- 인증 방식: 프로젝트의 기존 인증 방식을 따른다(없으면 기본 JWT)
- 포함: 이메일/비밀번호 로그인 폼, 폼 검증, 에러 메시지, 로딩 상태, 반응형 레이아웃

워크플로:
1. /plan 으로 컴포넌트 구조와 인증 흐름을 먼저 계획하고, 기존 페이지 패턴을 참고한다
2. 테스트 먼저(superpowers:test-driven-development): 로그인 폼 단위 테스트와 인증 흐름 통합 테스트를 작성한다
3. 로그인 페이지와 인증 로직을 구현한다
4. /code-review 로 구현을 리뷰한다
5. /quality-gate 로 모든 테스트 통과와 페이지 정상 렌더링을 확인한다

보안 요구사항:
- 비밀번호를 평문으로 전송하지 않는다
- 무차별 대입 공격 방지(rate limiting)
- XSS 방어

인수 기준:
- 모든 테스트 통과, 커버리지 80%+
- 모바일·데스크톱에서 페이지 정상 렌더링
- 로그인 성공 시 dashboard 로 이동, 실패 시 에러 메시지 표시

하지 말 것:
- 회원가입 페이지는 구현하지 않는다
- 비밀번호 찾기 기능은 구현하지 않는다
- 기존 라우팅 구조를 수정하지 않는다
```

### Example 2: Moderate English Prompt

**User input:**
```
Add a REST API endpoint for user profile updates with validation
```

**Phase 0 detects:** `pyproject.toml` with Python 3.13, FastAPI

**Optimized Prompt (Full):**
```
Add a REST API endpoint for user profile updates (PATCH /api/users/:id).

Tech stack: Python 3.13 + FastAPI (detected from project)

Requirements:
- PATCH /api/users/:id — partial update of user profile
- Input validation for fields: name, email, avatar_url, bio
- Auth: require valid token, users can only update own profile
- Return 200 with updated user on success
- Return 400 with validation errors on invalid input
- Return 401/403 for auth failures
- Follow existing API patterns in the codebase

Workflow:
1. /plan the endpoint structure, dependencies, and Pydantic validation
2. Write pytest cases first (superpowers:test-driven-development) for success, validation failure, auth failure, not-found
3. Implement following existing router patterns
4. /fastapi-review
5. /quality-gate — run the full test suite, confirm no regressions

Do not:
- Modify existing endpoints
- Change the database schema (use existing user table)
- Add new dependencies without checking existing ones first
```

### Example 3: EPIC Project

**User input:**
```
Migrate our monolith to microservices
```

**Optimized Prompt (Full):**
```
Run /plan-prd, then /plan, for: "Migrate monolith to microservices architecture"

Before executing, answer these questions in the PRD:
1. Which domain boundaries exist in the current monolith?
2. Which service should be extracted first (lowest coupling)?
3. Communication pattern: REST APIs, gRPC, or event-driven (Kafka/RabbitMQ)?
4. Database strategy: shared DB initially or database-per-service from start?
5. Deployment target: Kubernetes, Docker Compose, or serverless?

The plan should produce phases like:
- Phase 1: Identify service boundaries and create domain map
- Phase 2: Set up infrastructure (API gateway, service mesh, CI/CD per service)
- Phase 3: Extract first service (strangler fig pattern)
- Phase 4: Verify with integration tests, then extract next service
- Phase N: Decommission monolith

Each phase = 1 PR, with /quality-gate between phases.
Use /save-session between phases. Use /resume-session to continue.
Use Orca worktrees (`orca-cli`) for parallel service extraction when dependencies allow.

Recommended: Opus 5.5 for planning, Sonnet 5.5 for phase execution.
```

---

## Related Components

| Component | When to Reference |
|-----------|------------------|
| `/plan-prd` + `/plan` | EPIC-scope optimized prompts |
| `cost-aware-llm-pipeline` | Token optimization recommendations |
