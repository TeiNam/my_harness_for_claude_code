# CLAUDE.md

Guidance for Claude Code working in this repository.

## Project Overview

Personal Claude Code harness — a curated set of agents, skills, commands, hooks, rules, and MCP configs tailored to the owner's workloads.

This is **not** a published plugin. It is a working, standalone harness: trim, edit, and rewrite freely.

**이 폴더가 곧 설치본이다.** `~/.claude/_harness` 와 자산 링크가 여기를 가리켜, 저장하는 순간 열려 있는 모든 세션에 적용된다. 훅과 설치 스크립트는 `git worktree` 로 분리한 폴더에서 고치고 시험한 뒤 머지로 반영한다.

## Owner's Primary Workloads

When picking agents/skills/rules to apply, bias toward what's relevant to these:

- **Python**: general coding, data analysis (pandas/polars/duckdb), FastAPI
- **Rust**: general coding
- **Frontend**: React + Vite + TypeScript, Obsidian plugin development
- **Data**: RDBMS modeling (Postgres/MySQL), MongoDB, DuckDB
- **Cloud / AI**: AWS, Amazon Bedrock, Hugging Face models for real-time speech transcription
- **Node.js**: server + tooling
- **Writing**: creative writing, tech blogging, presentation (PPT) authoring
- **Social Content**: LinkedIn personal-branding content production (voice profile, posts, hooks, graphics, carousels) — separate social workload split into `social-voice` / `social-content` / `social-visual`, not bundled into `writing`

## Layout

- `agents/` — subagents available for delegation
- `skills/` — domain knowledge / workflow definitions
- `commands/` — slash commands (markdown with `description:` frontmatter)
- `hooks/` — trigger-based hook configs (JSON + handler scripts)
- `rules/` — **컨텍스트 예산이지 문서 폴더가 아니다.** 설치된 rule 은 `paths:` frontmatter 가 없으면 모든 프로젝트의 모든 세션에 로드된다. 그래서 `rules/common/` 에는 언제나 참인 불변 제약 4개만 둔다(`korean-language`·`git-workflow`·`security`·`coding-style`, 합계 <12KB). 언어·도메인 폴더(`python/`·`typescript/`·`rust/`·`web/`)는 `coding-style.md` 하나씩만 두고 `paths:` 로 게이팅해 해당 파일을 건드릴 때만 로드된다 — 이 환경에서 정해 둔 기본값과 읽을 스킬만 적는다. 절차·참고 자료(테스트 전략, 리뷰 체크리스트, 모델 라우팅 등)는 `docs/rules-reference/` 로 — 필요할 때 읽는다. 두 규칙은 `tests/scripts/install/workloads.test.js` 가 강제한다. `korean-language` 는 워크로드 선택과 무관하게 **항상 설치**된다(`select-assets.js` 의 `ALWAYS_INSTALLED` — `--no-core`·`--workload=rust` 로 core 를 빼도 따라온다).
- `mcp-configs/` — MCP 설정(proxy-first). **커밋된 `proxy/config.json`(5개)이 실사용 SSOT** 이고, `--with-mcp` 는 워크로드 전체 기준으로 이 파일을 덮어써 65개까지 늘린 사고 전례가 있다(디스크 9Gi + 프록시 3.0GiB). MCP 만 다시 띄울 때는 `cd mcp-configs/proxy && docker compose --profile terraform up -d`. 카탈로그 구조·사고 상세는 **`mcp-configs/README.md`**.
- `scripts/` — Node.js utilities for hooks, install/uninstall, audits
- `tests/` — test suite for `scripts/`
- `docs/rules-reference/` — 상시 로드가 필요 없는 참고 문서 6개(`testing`·`performance`·`code-review`·`development-workflow`·`agents`·`model-routing`)와 rules 안내 `README.md`. 설치되지 않으므로 컨텍스트를 먹지 않는다.
- `docs/hooks-policy.md` — 훅 판정 기준·은퇴 이력·병합 동작. **훅을 추가·제거하려면 먼저 읽는다.** 적어 둔 훅 수는 `scripts/ci/validate-hooks.js` 가 hooks.json 과 대조한다.
- `docs/orca-dependencies.md` — Orca 와 `~/.claude` 를 공유하는 지점 전체(훅 11개·스킬 5종·역할 분리·점검 명령·Orca 없이 쓸 때).
- `docs/harness-assets.md` · `docs/install-menu.md` — CLAUDE.md 에서 옮겨온 스킬·에이전트 카탈로그와 설치 메뉴 상세. CLAUDE.md 는 매 세션 100% 로드되므로 "작업할 때만 필요한 목록"은 여기 둔다.
- `docs/` — long-form reference (writing guides, security guide, steering rules). `docs/plugin.md` 는 하네스와 함께 설치하는 동반 플러그인 목록(superpowers·codex·ui-ux-pro-max 등) — 이 플러그인들과 겹치는 하네스 자체 스킬(`tdd-workflow`·`verification-loop`·`codex-cli`·`design-system`)은 2026-07-26 제거됨. 새 스킬 추가 시 플러그인과의 중복 여부를 먼저 확인할 것.

## High-value Agents

`agents/` 10종 — 리뷰 `code-reviewer`(Opus, `/cross-review` 의 Claude 쪽)·`typescript-reviewer`, 조사 `deep-researcher`·`docs-lookup`·`code-explorer`, 기술 문서 `tech-writer-monolith`·`tech-doc-writer`·`tech-fidelity-auditor`·`doc-quality-detector`·`doc-clarity-reviewer`. 계획은 내장 `Plan`, 그 밖의 구현은 `general-purpose` 에 `model`·`effort` 를 지정해 쓴다. 지운 에이전트와 대신 쓰는 것은 **`docs/harness-assets.md`**.

### Model Routing (per-agent model tiers)

`model:` 은 항상 **별칭**(`opus`/`sonnet`/`haiku`)으로 적는다 — 핀된 버전 ID 금지. 현재 `opus`→**Opus 5.6 — 기본 모델**(Claude Code 기본 effort 는 `medium`, 하네스는 `xhigh`), `sonnet`→Sonnet 5.6, `haiku`→Haiku 5.5, 그리고 `fable`→Fable 5.2(Opus 위 티어, 토큰당 2× Opus — $8/$40). **별칭 해석은 프로바이더마다 다르다** — Bedrock 에서는 `ANTHROPIC_DEFAULT_HAIKU_MODEL` 을 핀하지 않으면 `haiku` 가 4.5 로 풀리고, 5.6 은 `global.` 접두어로만 호출된다(서울 리전 전용 ID 없음). 최상위 `effortLevel` 은 이 라인업에 적용되지 않는다(`modelSettings`·`/effort` 사용). **이전 세대는 쓰지 않는다** — Opus·Sonnet 은 5.6, Haiku 는 5.5, Fable 은 5.2 만. 라인업의 단일 출처는 `scripts/lib/model-lineup.js` 이고, `npm run optimize-settings` 가 `settings.json` 의 별칭 핀 4개와 `availableModels`(별칭이 아니라 **전체 ID** — 별칭 목록은 Opus 5·Fable 5.1 을 통과시킨다, 실측)를 검사·적용한다. 거절(refusal) 시에도 옛 세대로 폴백하지 않는다. 상세·모델 전환 방향 규칙은 `docs/rules-reference/model-routing.md`. **`fable` 의 역할은 셋이다** — ① Opus 가 `xhigh` 로도 못 푼 어렵고 복잡한 문제를 **단독으로** 푼다 ② **오케스트레이션 마스터**: 계획·위임·판정은 Fable, 실행은 `opus` ③ 회복 불가 게이트의 **최종 판정 1콜**. 사다리는 `opus` `xhigh` → `fable` → 그다음은 위가 아니라 **옆(Codex)**. frontmatter 상시 배정은 여전히 금지이고(세션 `/model fable`·per-call·fork 로만 닿는다), Fable 세션의 운영 규칙(공식 Fable 5.2 지침)은 **`fable-mode` 스킬**이 담는다. **Fable 세션에서 모델을 지정하지 않은 서브에이전트는 Fable 을 상속한다**(내장 `Explore` 포함, 2026-11-15 실측) — 위임할 때는 하네스 에이전트를 쓰거나 `model`·`effort` 를 명시한다.

**모두 `opus` `xhigh` 로 돌린다. 단순 작업만 `opus` `high`, 리뷰는 `opus` `xhigh` + Codex 다**(2027-01-02 오너 결정 — 비용보다 품질). 단순 작업은 할 일이 이미 정해져 있고 틀려도 바로 보이는 일이다: 검색, 문서·버전 조회, 한 파일 수정, 기계적 편집, 문서 뼈대. 애매하면 `xhigh`. Agent 를 부를 때 frontmatter 가 없는 내장 에이전트에는 이 기준대로 `model` 과 `effort` 를 함께 적는다 — `general-purpose`·`Plan` 은 `opus`/`xhigh`, `Explore` 는 `opus`/`high`. `sonnet`·`haiku` 는 사용자가 지정했을 때와 30일 보존이 허용되지 않는 자료(`sonnet`)에만 쓴다.

권위 있는 정책(작업 표·에이전트 클래스 맵·오케스트레이션·Codex 핸드오프 기준)은 **`docs/rules-reference/model-routing.md`**; `/model-route` 도 이를 따른다.

## High-value Skills for Owner's Workloads

`skills/` 62종 — 전부 실제 내용이 채워져 있고 placeholder 는 없다. 설치된 스킬은 `description` 이 매 세션 로드되므로 여기서 다시 나열하지 않는다. 워크로드별 카탈로그·출처(origin)·중복 판정 이력은 **`docs/harness-assets.md`**.

새 스킬을 추가할 때 확인할 것 세 가지: ① 동반 플러그인(`docs/plugin.md`)과 겹치지 않는지 — 겹쳐서 제거된 전례가 있다(`tdd-workflow`·`verification-loop`·`codex-cli`·`design-system`) ② 기존 스킬의 부분집합이 아닌지(`seo` 가 `seo-geo-aeo` 에 흡수된 전례). ③ 레이아웃 — 100줄 넘는 참고 파일엔 목차, SKILL.md ≤500줄, 모든 파일은 SKILL.md 에서 직접 링크(1단계). `node scripts/ci/validate-skills.js` 가 경고하고 `--fix-toc` 가 목차를 넣는다. 나머지 규칙(자유도·체크리스트·검사 루프·설치 명시)은 `/learn` 의 Skill Layout Rules. 행동이 바뀌는지는 `npm run eval:skills`(유료, `evals/skills/` 케이스를 스킬 있음/없음 두 군으로 실행, 리포트는 로컬 전용)로 모델별로 잰다 — 2026-11 실측에서 Haiku 4.5·5.5 의 실패는 전부 스킬 미호출이었고, Haiku 5.5 는 기본 판단은 강하지만 스킬을 스스로 잘 부르지 않아 위험 작업 스킬은 description 맨 앞에 트리거를 둔다.

## Workload-based Install (2-tier 메뉴)

설치는 **도메인 축 6개 톱레벨**(dev / cloud / ai / data / research / writing) → 중분류 → 상세의 3단계 체크박스 메뉴다. 중분류가 곧 워크로드 키라서 "데이터 → MySQL" 만 골랐을 때 Postgres 가이드가 끌려오지 않는다.

- 메뉴 정의는 `scripts/install/menu.js`, 워크로드 키 카탈로그는 `scripts/install/workloads.js`. 자산 추가는 파일을 두고 frontmatter 에 `workloads: [...]` 만 적으면 끝(휴리스틱 폴백도 있음).
- **메뉴 baseline 은 `core` + `writing` + `report`** (`menu.js` 의 `ALWAYS_INCLUDED`). 글·문서 작업 비중이 높아 매번 고르는 것이 의미가 없으므로 고르지 않아도 따라온다(합계 상시 비용 ~1.7k tok — 스킬은 description 만 로드되고 본문은 호출 시 읽힌다). 소셜 콘텐츠(`social-*`)는 별도 축이라 옵트인으로 남긴다. 이 baseline 은 **메뉴 경로에만** 적용된다 — `--workload=` 저수준 플래그는 "정확히 이것만"이라는 뜻이므로 그대로이고, 프로젝트 로컬 설치에서 글쓰기를 빼려면 그 경로를 쓴다.
- 워크로드 흐름에 들어오는 kind 는 **agent·command·skill·rule** 4종. hooks·mcp 는 분류 밖이라 설치 후 별도로 묻는다(`--with-hooks` / `--with-mcp` / `--no-extras`).
- 버전 올리기: `npm run update` — `git pull` 뒤 `install.sh --update` 로 기록된 워크로드 그대로 새 자산 링크·죽은 링크·깔린 훅·매니페스트 버전을 맞춘다(메뉴 없음, `install.ps1` 에는 없다).
- 드리프트 점검: `npm run check-drift` — 레포가 깔아야 할 자산 vs 실제 심볼릭을 대조한다. 읽기 전용.
- **settings.json 점검: `npm run optimize-settings`** — 읽기 전용이 기본이고 고칠 것이 있으면 exit 1, `-- --apply` 로 적용한다. 프로파일 유무·유효성, **모델 라인업**(별칭 핀·`availableModels` 가 현재 세대인지), 읽히지 않는 env(은퇴한 `HARNESS_*`, 현재 라인업에서 무효인 Claude Code 변수), 낮은 출력 한도, 평문 비밀값이 든 `settings.json.bak.*`(**값은 절대 출력하지 않고 sha+길이로만** 식별), 스킬 description 의 `skillListing*` 캡과 최근 세션에서 설명 없이 이름만 전달된 스킬을 본다. 훅은 `merge-hooks.js`, 링크는 `check-drift.js` 담당이라 겹치지 않는다.
- **컨텍스트 절감 목적으로 워크로드를 줄이는 건 헛수고다**(실측): 안 쓰는 워크로드 6개를 다 빼도 상시 비용은 13 tok 만 줄었다(`aws-rds`·`devops`·`integration`·`data-analysis` 는 MCP 분류용 키라 자산이 없다). 줄일 곳은 **상시 로드분**이다 — 다른 프로젝트 상시는 ≈8.3k tok(스킬 description 5.1k + 에이전트 0.8k + rules 1.8k + 커맨드 0.6k)이고, 이 레포 CLAUDE.md 는 이 레포 세션에만 얹힌다.

메뉴 구조·플래그·워크로드 키 전체 목록은 **`docs/install-menu.md`**.

## Hooks

**훅은 "되돌리기 어려운 행위 차단"만 담당한다.** 모델이 좋아질수록 훅을 늘리면 답변 품질이 *내려간다* — 스스로 판단해서 하려던 일을 매번 끼어들어 되돌리기 때문이다. 그래서 훅 수는 늘릴 대상이 아니라 줄일 대상이고, `Edit`·`Write`·`Stop` 에 붙는 코어 훅은 **0개**다. 품질 점검은 커맨드(`/cross-review`, `/quality-gate`)로 사람이 부를 때 돈다.

- `hooks/hooks.json` — **2그룹**: `pre:bash:dispatcher`(Bash 직전에 git 의 커밋·푸시 검사 우회를 막고, 기본 브랜치 푸시는 사용자에게 확인) · `subagent:budget`(서브에이전트 지침). 설치: `./install.sh --with-hooks` (또는 `install.ps1 -WithHooks`)
- **프로파일 기본은 `minimal`** 이고 설치가 `settings.json` 의 `env.HARNESS_HOOK_PROFILE` 에 명시한다. 훅 수는 같고 `strict` 만 확인 대신 막는다
- **`settings.json` 의 `hooks` 를 손으로 편집하지 않는다** — `merge-hooks.js` 를 쓴다. 소유권 판정은 "우리 스크립트를 우리 런처로 부르는가" 하나이므로 서드파티 훅(Orca 11개)은 자동 보존된다. `--dry-run` 으로 sweep 목록을 먼저 확인할 것

쓰는 법은 `hooks/README.md`, 판정 기준과 은퇴 이력은 **`docs/hooks-policy.md`**.

## Orca Integration

이 하네스는 **Orca 안에서 돌아간다.** Orca 는 자체 훅을 `settings.json` 의 12개 이벤트에 심고(Orca 밖에서는 no-op) 자체 스킬 5종을 링크한다. **겹치는 기능은 한쪽만 쓴다** — 워크트리 격리·핸드오프 = `orca-cli`, statusLine = claude-dashboard, 세션 재개 = 네이티브 `/resume`, **브라우저 컨트롤 = `ego-browser` 1순위**(사용자 로그인 세션을 그대로 쓰는 Chromium, 2026-12-17 결정 — 작업 전 `ego-browser skill` 로 사용법을 받는다) **→ Orca 임베디드 브라우저**(`orca tab`·`goto`·`snapshot`·`click`·`eval`·`screenshot` + 세션 프로필) **→ 실패하면 Playwright**. playwright MCP 를 상시 등록하지는 않는다 — 폴백은 `npx playwright` 스크립트로 시작하고, 잦아지면 그때 등록한다. Claude for Chrome·`chrome-cli` 는 경로에서 제외한다(조작 층이 없거나 Orca 와 중복). E2E 러너·영상 녹화(`ui-demo`)·HTML→PDF(`pdf`)는 원래부터 Playwright 몫이다.

### 워크트리 간 오케스트레이션은 Orca 전담 — 세션 내 지휘는 Fable 5.2

**층이 둘이다.** 세션 안에서 한 메인 스레드가 계획하고 leaf 서브에이전트(동시 5개까지)에 위임해 판정하는 일은 Claude Code 안에서 하고, 세션이 Fable 5.2 면 Fable 이 그 **오케스트레이션 마스터**다(`fable-mode` 스킬). 워크트리를 넘는 팬아웃·task DAG·coordinator 루프·블로킹 ask/reply 는 전부 **Orca `orchestration`** 이다(이때 조율자 세션을 Fable 로 둘 수 있다). 이유는 능력이 아니라 **상태의 소유자**다 — 워크트리·worker_done 대기를 들고 있는 쪽이 Orca 이고, 같은 작업 집합에 조율자가 둘이면 경쟁한다.

그래서 `Workflow` 툴은 **전역에서 내렸다**(`~/.claude/settings.json` 의 `enableWorkflows: false` · `ultracode: false`). 안 쓰기로 한 툴의 설명이 매 세션 시스템 프롬프트에 실리던 비용까지 함께 사라진다. Orca 밖에서 팬아웃이 필요해지면 문서에 분기를 남겨두는 대신 **그 키를 켠다**.

### 서브에이전트 위임 — 이 문단이 상시 승인이다

서브에이전트는 비용과 시간을 곱한다 — 각자 맥락을 다시 세우고, 다시 탐색하고, 보고하며, 메인 스레드는 그 보고를 다시 읽는다. 이득이 그 오버헤드를 분명히 넘을 때 위임한다. 아래 조건에 맞는 위임은 사용자에게 따로 묻지 않는다.

위임한다: 서로 독립적이고 병렬로 나뉘는 큰 작업(여러 파일에 걸친 넓은 조사 등), rubric 이 정해진 역할(리뷰·조사·기술 문서)을 사용자가 요청했을 때.

직접 한다: 도구 호출 몇 번으로 끝나는 일(파일 몇 개 읽기, 몇 군데 편집, 단순 검색·검증), 자기 작업의 재확인 — 검증은 메인 루프에서 한다.

위임할 때: 첫 브리핑을 정확히 한다(띄우고 기다렸다 다시 브리핑하지 않는다). 위임했으면 맡긴다 — 결과를 다시 도출하지 않는다. 한 서브에이전트로 되면 하나만 쓰고, 독립 작업 여럿은 한 메시지에서 동시에 띄운다.

| 필요한 것 | 수단 |
|---|---|
| 지금 컨텍스트가 그대로 필요한 곁가지(조사·초안·교차검증) | **`fork`** — `Agent(subagent_type:"fork")`. 시스템 프롬프트·툴·모델·히스토리를 상속하고 프롬프트 캐시를 공유해 cold 보다 싸다. 단 fork 는 fork 를 못 만든다(1단) |
| rubric 이 이미 정해진 역할(리뷰·조사·기술 문서) | `agents/` 의 cold 에이전트 — 툴을 좁힐 수 있다. rubric 스킬은 `skills:` frontmatter 로 preload 되어 있고(8/10), 판단 깊이는 `effort:` 로 박아뒀다 |
| 워크트리 격리·소유권 이전 | Orca (`orca-cli`) |
| 추론 깊이 | 팬아웃이 아니라 effort 를 올린다(`/effort`) |

cold 에이전트도 **CLAUDE.md 계층과 `rules/` 는 자동으로 상속한다** — 내장 `Explore`·`Plan` 둘만 예외이고 그건 바꿀 수 없다. 상속되지 않는 것(대화 히스토리·스킬 본문·SessionStart 컨텍스트)과 그 보완 레버는 **`docs/orca-dependencies.md`**.

동시성·재귀 상한 — 동시 5개까지(파일을 고치는 에이전트끼리는 맡은 파일이 겹치지 않을 때만), 서브에이전트는 leaf(`subagent:budget` 이 못박고 fork 는 애초에 중첩 불가), 그 이상은 Orca 다. 라우팅 표 전문은 `docs/rules-reference/agents.md` → Subagent Routing.

하네스가 담당하는 것은 셋뿐이다: **① 취향·언어 규칙(`rules/`) ② 도메인 스킬(`skills/`) ③ 되돌리기 어려운 행위 차단(코어 훅 2개)**. 전체 의존 지점·역할 분리 표·점검 명령은 **`docs/orca-dependencies.md`**.

## Self-evolution (학습 메커니즘)

- **`/lessons`** (경량) — 반복 교정 교훈을 `skills/lessons-learned/SKILL.md` 에 한 줄씩 누적. **사용자 확인 후에만 기록한다**(자동 편집 안 함).
- **`/learn`** (중간, 패턴→skill) — 비자명한 문제 해결을 재사용 skill 1개로 추출. 품질 게이트(Save/Improve/Absorb/Drop)와 저장 위치(Global vs Project) 판정을 거친다.

**자동 층위(instinct)는 없다.** 상시 관찰로 instinct 를 누적하던 continuous-learning-v2 는 산출물이 0이라 `627dd9f` 에서 제거됐다(-13,062줄). 다시 붙이려면 그 커밋을 되살리는 것이 아니라 관찰 결과가 **실제로 쓰이는 경로**(`/lessons` → `rules/`)부터 확인하고 시작한다.

반복되는 lesson 은 `/lessons promote` 로 막는다 — 구조 → 타입·린트·CI → 테스트 순으로 검토하고, `rules/` 는 상시 로드 예산이므로 검사로 막을 수 없는 불변 제약만 올린다.

## Running Tests

```bash
node tests/run-all.js
node tests/hooks/hooks-json.test.js
```

## Release — PR 머지 전 필수 3종

머지 직전에 셋을 확인한다. 하나만 빠져도 설치본이나 문서가 레포와 어긋난다.

1. **버전 범프** — `VERSION`(설치가 읽는 정본)과 `package.json`·`package-lock.json`(2곳)을 **함께** 올린다. 한쪽만 올리면 `_harness-manifest.json` 이 낡은 버전을 기록하고 `check-global` 이 "current" 로 오판한다(v0.5.0 에서 실제로 발생). `tests/scripts/install/manifest.test.js` 의 "VERSION and package.json version agree" 가 이 드리프트를 잡는다. 기준은 **설치본이 그 변경을 참조하는가**다: 자산 계약·정책·훅 출력이 바뀌면 **마이너**, 스크립트·설치 동작의 버그 수정이면 **패치**, `docs/`·README 만 바뀌면 **범프하지 않는다**(설치되지 않는 파일이라 manifest 가 가리킬 것이 없다 — 레포 이력에도 문서 PR 범프 전례가 없다).
2. **CHANGELOG.md** — `.githooks/pre-commit` 이 자동 재생성한다. 단 **스쿼시 머지 뒤에는 병합 전 해시가 남는다**(그 커밋들이 main 에 없다). 머지 후 첫 커밋이 정정하므로 릴리스 커밋을 머지 다음에 두거나, 머지 후 `head CHANGELOG.md` 로 확인한다.
3. **README.md·README.ko.md·README.ja.md** — 변경이 README 의 사실을 건드렸는지 본다: 자산 개수(에이전트·커맨드·스킬·훅), 설치 플래그·메뉴, 모델 티어 표, 자주 쓰는 커맨드 목록. 커맨드를 추가하면 `npm run command-registry:write` 도 함께 돌린다.

## Key Commands (subset)

- `/plan` / `/feature-dev` — start work (TDD는 superpowers 플러그인의 `test-driven-development` 스킬)
- `/cross-review` — 코드 리뷰의 기본(Claude + Codex)
- `/build-fix` / `/rust-test` / `/test-coverage`
- `/refactor-clean` / `/security-scan` / `/quality-gate`
- `/skill-create` / `/learn` / `/lessons`
- `/save-session` / `/resume-session` / `/checkpoint`

## Language

@rules/common/korean-language.md

## README Conventions

README.md 를 새로 쓰거나 고칠 때는 **`readme-rule` 스킬**(`skills/readme-rule/`, `core` 워크로드)을 쓴다. 영어 `README.md` 가 기준이고 `README.ko.md`·`README.ja.md` 를 같은 PR 에서 함께 고친다. GitHub 트렌딩 상위 레포 방식이다: 가운데 정렬 헤더(로고 → 이름 → 태그라인 → 상태 배지 최대 5개 → 핵심 기술 배지 최대 5개 → 링크 줄) → 움직이는 데모 GIF(없으면 스크린샷) → 이점 중심 기능 → 복붙되는 Quick Start → 전체 흐름도 한 장(archify, 설계도가 아니라 사용자 관점의 흐름). 린터 같은 부수 도구는 배지로 올리지 않고, 이미지·수치·명령은 레포에서 확인되는 것만 쓴다. 후원 배지(Buy Me A Coffee)는 `git remote` owner 가 `teinam` 인 개인 레포에만 붙인다 — 클라이언트·회사 레포로 개인 링크가 새어 나가지 않게 하기 위해서다.

## Code Style (Node parts)

- Node.js >=22, plain CommonJS in `scripts/`
- No TypeScript in this harness's own scripts (plain `.js`)
- File naming: lowercase with hyphens
- Hook scripts: small and focused (under ~200 lines); shared parsing goes in `scripts/lib/`.
- Hook scripts must exit 0 on non-critical errors so they never block the user's tool call.

## Origin

Originally assembled on 2026-05-22 from two sources, then trimmed to remove plugin-bootstrap dependencies and run standalone. Selection criteria: only what maps to the workloads above. Enterprise/healthcare/blockchain/mobile-only material was intentionally left out.

Some files still carry references to the original projects — replace as you customize.
