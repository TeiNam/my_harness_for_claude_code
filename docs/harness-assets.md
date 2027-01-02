# Harness Assets — 스킬·에이전트 카탈로그

> CLAUDE.md 에서 옮겨온 상세 목록. 스킬·에이전트를 추가·정리·중복 확인할 때 읽는다.
> 설치된 스킬의 `description` 은 이미 매 세션 로드되므로, 이 문서는 *어떤 자산이 왜 있는지*와
> 워크로드 매핑을 기록하는 용도다.

## Agents (10)

- **리뷰**: `code-reviewer`(Opus — `/cross-review` 의 Claude 쪽), `typescript-reviewer`
- **조사**: `deep-researcher`(exa + Brave), `docs-lookup`, `code-explorer`
- **기술 문서** (`tech-writer` 스킬이 부른다): `tech-writer-monolith`, `tech-doc-writer`, `tech-fidelity-auditor`, `doc-quality-detector`, `doc-clarity-reviewer`

### Model Routing (per-agent model tiers)

Agents declare `model:` as an **alias** (`opus` / `sonnet` / `haiku`), never a pinned version ID. 현재 라인업은 Opus 5.6(기본 모델) · Sonnet 5.6 · Haiku 5.5 · Fable 5.2(frontmatter 배정 금지)이고, 단일 출처는 `scripts/lib/model-lineup.js` 다. 에이전트는 전부 `opus` 이고 effort 는 `xhigh`(`docs-lookup` 만 `high`)다. 나머지 정책은 여기서 되풀이하지 않는다 — 세대가 바뀔 때마다 어긋난다.

- 모델·effort 기준·작업 표·모델 전환·거절·Fable 역할·Codex 핸드오프 → `docs/rules-reference/model-routing.md`
- 에이전트 frontmatter(`skills:` preload, `effort:` 를 박는 기준) → `docs/rules-reference/agents.md` 의 Frontmatter Conventions
- Fable 세션 운영 규칙 → `skills/fable-mode/`

## High-value Skills for Owner's Workloads

Filled-in (real content, not placeholder):

- **DB (NoSQL)**: `skills/mongodb-guideline/`, `skills/dynamodb-guideline/` — schema / index / sharding / connection
- **Frontend**: `skills/obsidian-plugin-develop/` (automated-review rules from `eslint-plugin-obsidianmd`, declarative settings 1.13+, i18n, release + community directory checklist — synced 2026-11-13 against obsidian 1.14.4; example code is verified with tsc + the official linter), `skills/vite-patterns/`, `skills/frontend-patterns/`, `skills/frontend-design/` (origin: anthropics/skills — aesthetic direction, typography, anti-template judgment)
- **Supanova (한글 랜딩페이지 디자인 엔진)**: `skills/taste-skill/` — origin: supanova-design-skill-main (based on Leonxlnx/taste-skill). Standalone HTML + Tailwind CDN 랜딩페이지를 한글 우선(Pretendard, `word-break: keep-all`, 자연스러운 한국어 카피)으로 생성/리디자인. `taste-skill` 상단에 `DESIGN_VARIANCE`/`MOTION_INTENSITY`/`VISUAL_DENSITY`/`LANDING_PURPOSE` 4개 설정값. 새 페이지·기존 페이지 개선 모두 `taste-skill` 하나로 한다(`redesign-skill`·`soft-skill` 은 같은 상류의 중복본이라 2026-12-25 제거). `frontend` 워크로드.
- **SEO/GEO/AEO**: `skills/seo-geo-aeo/` (origin: SNLabat/SEO-GEO-AEO-Skill) — URL 하나로 SEO·GEO(생성형 검색엔진)·AEO(답변엔진) 3축 감사. 보고는 채팅으로 하고 Word/PDF 는 요청받았을 때만 만든다. `frontend` 워크로드. (harness 자체 `skills/seo/` 는 이 스킬의 부분집합이라 2026-07-31 제거됨 — SEO 작업은 이 스킬 하나로 통합.)
- **AI**: `skills/claude-api/` (Anthropic SDK), `skills/foundation-models-on-device/`, `skills/cost-aware-llm-pipeline/`, `skills/aws-bedrock/`, `skills/realtime-stt-huggingface/`, `skills/ai-tui/`
- **AI TUI (터미널 에이전트 초기화면·두뇌)**: `skills/ai-tui/` — Claude Code·stocker 스타일 터미널 AI 에이전트의 초기화면(배너·로고·입력창·힌트바 6요소)과 두뇌(프롬프트·스킬·MCP·사용룰)를 세팅하는 크로스 언어 레퍼런스. `references/` 4종 — 언어별 3종(`node-pi-tui`, `rust-ratatui`, `python-textual`)과 언어 중립 `agent-brain-setup`. 유지형(pi-tui/textual) vs 즉시형(ratatui) 렌더링 차이와 ANSI 폭 함정을 언어별로 대비. `${CLAUDE_SKILL_DIR}` 토큰 치환. `ai`·`nodejs`·`rust`·`python-backend` 워크로드로 통합.
- **Codex (교차 모델 세컨드 오피니언)**: codex **플러그인**(openai/codex-plugin-cc — 설치는 `docs/plugin.md`) — `codex:rescue` 스킬·`codex:codex-rescue` 에이전트로 다른 모델 패밀리의 독립적 리뷰(adversarial 검토)·tie-break·대규모 기계적 편집 오프로드. 하네스 자체 `skills/codex-cli` 는 플러그인과 중복이라 제거됨(2026-07-26). Codex 출력은 검증 대상인 제안이지 정답 아님.
- **문서 생성 (PDF)**: `skills/pdf/`(작업별 도구 선택, Playwright 로 HTML→PDF, reportlab·pypdf 폼의 한글 깨짐, 렌더링해서 눈으로 확인). `docx`·`xlsx` 는 라이브러리 튜토리얼뿐이라 2026-12-25 제거 — 모델이 python-docx·openpyxl 로 직접 처리한다. 슬라이드는 `ppt-authoring`+`frontend-slides`.
- **다이어그램 생성**: `archify` 는 2026-09-25 하네스 밖으로 뺐다 — 상류(tt-a1i/archify)가 Claude 플러그인이 아니라 skills CLI 로 배포하고(`npx skills add tt-a1i/archify -g`) 갱신이 잦아, 2.5MB·77파일 벤더링이 매번 뒤처졌다. 설치는 `docs/plugin.md` 참고. 하네스에는 `skills/drawio-diagram/`(draw.io/mxGraph XML, MCP 검증 루프)이 남는다 — archify 는 self-contained HTML 산출, drawio 는 .drawio 파일 산출.
- **Cloud**: `skills/aws-cloud/` (바뀐 서비스 표, 서비스 선택, IAM·네트워크·로그 기본값, 첫날 비용 가드레일, IaC)
- **FinOps**: `skills/aws-finops/` — FinOps Foundation Framework(Inform/Optimize/Operate) + AWS Cost Management(Cost Explorer·CUR·Budgets·Anomaly, 태깅·Cost Categories, Savings Plans vs RI, Compute Optimizer, 단위경제학, showback/chargeback). `finops` 워크로드. AWS 청구서·커밋먼트 계층 담당(인프라 구성은 `aws-cloud`, LLM 토큰비용은 `cost-aware-llm-pipeline`).
- **Backend**: `skills/fastapi-backend-best-practices/` (기능 폴더 레이아웃, 라우터 단위 인증·OpenAPI 규율과 계약 테스트, 라이브러리 선택, 현재 버전의 함정), `skills/rust-patterns/`(기본값 + 컴파일러가 통과시키는 설계 실수)
- **Fable 운영 (`core`)**: `skills/fable-mode/` — Fable 5.2 세션의 역할(단독 난제 해결·오케스트레이션 마스터·최종 판정)과 공식 Fable 5.2 지침에 맞춘 운영 규칙, 위임 브리프 양식, Opus→Fable 승격 기준. Fable 세션에서 모델 미지정 서브에이전트가 Fable 을 상속하는 비용 함정을 막는다(실측). `evals/skills/fable-*` 로 측정.
- **실행 검증 (`core`)**: `skills/create-verification-skill/` — 앱을 실제로 띄워 사용자처럼 조작하고 증거를 남기는 `verify-<app>` 스킬을 프로젝트마다 만들고 갱신한다. origin: cursor/plugins pstack(MIT). 2027-01-02 에 pstack 의 생성·유지 스킬 2개를 하나로 합쳐 가져왔다. 테스트 실행 확인은 superpowers 의 `verification-before-completion`, Playwright 테스트 작성은 `e2e-testing` 이 맡는다.
- **성능 측정 (`core`)**: `skills/measure-performance/` — 두 버전을 번갈아 재는 `scripts/ab.js`(중앙값·범위·실패 수·부하·판정), 6줄 보고 형식, 하나씩 바꿔 유지하거나 되돌리는 개선 절차. pstack 의 `benchmark-checklist`·Hillclimb 를 참고했지만 문장은 가져오지 않았다. 2027-01-02 기준 측정에서 Opus 는 스킬 없이도 흔한 함정(측정되지 않은 작업, 한쪽만 튜닝, 1회 측정)을 모두 찾아냈다. 그래서 그 내용은 빼고, 실제로 빠뜨린 것(기기 부하, 교차 실행, 프로파일로 확인한 병목, 들쭉날쭉한 보고 기준)만 다룬다. 같은 비교 과제를 3회씩 돌리면 교차 실행·부하 기록·프로파일로 확인한 병목이 0/3 → 3/3 이 됐다(Opus 5.6). 개선 절차는 1회만 돌려 효과를 모른다.
- **README 작성 (`core`)**: `skills/readme-rule/` — README 를 GitHub 트렌딩 상위 레포 방식으로 쓴다(영어 기본 + 한국어·일본어판·가운데 정렬 헤더·상태 배지·핵심 기술 배지·데모 GIF·이점 중심 기능·Quick Start·전체 흐름도). 2026-12-26 트렌딩 45개 레포 실측이 근거이고, 그때 기술 스택 배지 매핑표를 빼고 핵심 기술만 최대 5개로 줄였다(실측 사용률 13%). 후원 배지는 origin owner 가 `teinam` 일 때만.
- **보안 감사 (`core`)**: `skills/security-audit/` (origin: cloudflare/security-audit-skill, MIT — 2026-12-13 상류 `b76cf16` 을 벤더링) — 코드베이스 전체 감사(unit review → 두 번째 에이전트의 검증 → cross-unit pass), 변경 1건 diff review(CI 게이트 포함), 위협 모델 초안, 6단계 감사. 변경마다 도는 `/cross-review`, `.claude` 설정을 스캔하는 `security-scan` 과 층이 다르다 — 기존 코드에서 결함을 찾아 독립 검증하는 감사 워크플로다. **상류 파일은 고치지 않는다**: 상류 스크립트가 마크다운을 줄 단위로 파싱해 프롬프트 패킷을 만들기 때문이다. 그래서 `validate-skills` 의 레이아웃 검사·`--fix-toc`(`VENDORED_SKILLS`)와 ESLint 에서 제외했고, `.gitattributes` 로 LF 를 고정했다. 하네스가 더한 것은 셋뿐이다 — `SKILL.md` frontmatter 의 `origin`·`workloads` 두 줄, MIT `LICENSE`, 상류 테스트(`*.test.cjs`·`*.test.py`) 제외(픽스처에 든 U+202E 가 `check-unicode-safety` 에 걸린다). 갱신할 때는 상류를 덮어쓴 뒤 이 셋을 다시 적용한다: `D=$(mktemp -d) && git clone --depth 1 https://github.com/cloudflare/security-audit-skill.git "$D" && rm -rf skills/security-audit && cp -RL "$D/skills/security-audit" skills/security-audit && cp "$D/LICENSE" skills/security-audit/ && find skills/security-audit -name '*.test.*' -delete` (frontmatter 두 줄은 그 뒤에 손으로 다시 넣는다). 하네스는 스킬을 심볼릭 링크로 설치하므로 `plan-units.cjs` 가 "symlink 로 도달했다"는 경고를 낸다 — 경고가 안내하는 대로 실제 경로를 `SKILL_DIR` 로 쓰고, 감사 도중에는 하네스 레포를 pull 하지 않는다. 전체 감사는 리뷰어 에이전트를 수십 개 띄우고(상류 실측: 중간 규모 레포 1~2.5시간·$17~51) 리뷰어가 세션 모델을 그대로 쓰므로, Fable 세션이 아니라 Opus 세션에서 돌리거나 모델을 지정한다.
- **Writing**: `skills/brand-voice/`, `skills/crosspost/`, `skills/frontend-slides/`, `skills/ppt-authoring/`, `skills/tech-writer/`
- **Tech Writer (기술 문서 작성·윤문)**: `skills/tech-writer/` — 한/영 기술 문서를 새로 쓰거나(write) 기존 초안을 윤문(polish)하는 오케스트레이터. `references/` 3종(quick-rules, tech-doc-taxonomy, tech-writing-playbook)과 전용 에이전트 5종(`tech-doc-writer`, `doc-clarity-reviewer`, `doc-quality-detector`, `tech-fidelity-auditor`, `tech-writer-monolith`)을 둔다. `${CLAUDE_SKILL_DIR}` 토큰 치환으로 경로 독립. `writing` 워크로드로 통합.
- **Humanize (한글 AI 티 제거)**: 2026-09-25 상류 공식 플러그인 `humanize-korean@im-not-ai` 로 이관했다(스킬 4 + 에이전트 9, 상시 ~988 tok). 하네스 사본이 동기화 PR(#44·#48)을 거듭해도 상류보다 뒤처졌기 때문이다(이관 시점 monolith 14줄·taxonomist 10줄 차이). 커맨드는 `/humanize-korean:humanize`·`humanize-redo`·`humanize-scan`. 잃은 것: 하네스가 덧붙이던 `effort`·`skills:` preload·`tools` 제한·`workloads` 게이팅 — 모델 티어는 상류 frontmatter 를 따른다.
- **Social Content (LinkedIn 개인 브랜딩 콘텐츠 제작)**: origin: charlie947/social-media-skills. 기술 문서/블로깅용 `writing` 워크로드와 분리했으므로 글쓰기 카테고리에서 "기술 문서"만 고르면 이 13종은 끌려오지 않는다. 설치 시 글쓰기 › 소셜 상세 tier(`--writing-social=`)로 파이프라인 단계별 3그룹을 골라 담는다 — **`social-voice`**(`voice-builder`(voice.md/about-me.md 생성), `newsletter-voice`, `profile-optimizer`) → **`social-content`**(콘텐츠 제작·검증: `post-writer`(프레임워크 모드 포함), `hook-generator`, `content-matrix`, `pinned-comment`, `reels-scripting`, `post-scorer`, `analytics-dashboard`) → **`social-visual`**(`graphic-designer`(화이트보드·브랜드 인포그래픽·명언 그래픽), `gemini-carousel`, `youtube-thumbnail`). `reels-scripting`은 `APIFY_API_TOKEN`·`GOOGLE_AI_API_KEY` 환경변수 필요.

## AWS Bedrock 워크플로 (최적화 포인트)

이 하네스는 "같은 모델을 AWS 계정·IAM·과금 경계 안에서" 쓰는 시나리오를 1급으로 다룹니다.

- **`aws-bedrock` 스킬** — Converse API, `bedrock-runtime` 모델 호출(Claude / Nova / Llama / Mistral / Cohere / Titan), Bedrock Agents·Knowledge Bases(관리형 RAG). 그리고 Guardrails(PII·금칙어·문맥 필터), Titan/Cohere 임베딩, prompt caching, provisioned throughput, 크로스 리전 inference profile. Bedrock vs 직접 provider SDK 선택 기준표 포함.
- **`aws-cloud` 스킬** — 신규로 쓰지 말아야 할 서비스와 대안, 컴퓨팅 선택표, IAM·네트워크·로그 기본값, 첫날 비용 가드레일, IaC 원칙.
- **`aws-finops` 스킬** — FinOps Foundation Framework(Inform/Optimize/Operate) 기반 비용관리. Cost Explorer·CUR·Budgets·Anomaly Detection, 태깅·Cost Categories, Savings Plans vs RI, Compute Optimizer, 단위경제학, showback/chargeback. `finops` 워크로드.
- **`cost-aware-llm-pipeline` 스킬** — 토큰·비용 추적과 모델 라우팅으로 Bedrock 호출 비용을 통제.
- **`claude-api` 스킬** — Bedrock과 Anthropic 직접 SDK를 함께 쓸 때의 스트리밍·tool use·캐싱 패턴.

워크로드 설치 시 `--category=ai,cloud` (또는 `--workload=ai,cloud`) 를 고르면 위 자산만 골라 설치합니다. 관련 트리거 키워드: `bedrock-runtime`, `Converse`, `InvokeModel`, `BedrockAgent`, `retrieve_and_generate`, `guardrail`, `inference profile`, `provisioned throughput`.

## pstack 비교 반영 — 2027-01-02

cursor/plugins 의 pstack(MIT, Lauren Tan)을 읽고 비교해 빠진 것만 기존 자산에 더했다. 문장을 가져온 것은
`create-verification-skill` 뿐이고(LICENSE 포함) 나머지는 아이디어만 참고했다.

| 자산 | 더한 것 |
|---|---|
| `/cross-review` | 검색이 못 찾는 영향, 재현을 요구하는 증명 모드, 버린 지적 보고 |
| `measure-performance` (신규) | 교차 측정 도구, 보고 형식, 단계별 개선 절차 |
| `tech-writer` | E-9(문서 유형 혼합), E-10(늦은 조건·경고) |
| `prompt-optimizer` | 넓히지 않고 깊게 만드는 질문, 사실과 추측 구분, 실험으로 정할 선택 |
| `code-explorer` | 커밋·PR 기록으로 "왜 이렇게 됐나"에 답하기(Bash 추가) |
| `create-verification-skill` | 수정 전 버전에서 증상을 두 번 본 뒤에만 고쳐졌다고 판정 |
| `fable-mode` | 통과·실패·판정 불가, 결정 기록, 사용자가 정할 일 목록 |
| `/refactor-clean` | 구조를 바꾸기 전 현재 동작 고정, 호출부 이전과 옛 API 삭제를 함께 |
| `/pr` | 파일 목록 대신 이유·포기한 대안·영향 범위·검증 |
| `e2e-testing` | UI 이전 작업의 스크린샷 기준. 기본 `threshold` 는 작은 색 변화를 통과시킨다(Playwright 1.66 에서 확인) |
| `deployment-patterns` | 두 번 실행되거나 중간에 죽는 단계 |
| `evals/skills` | 과발동 사례 `no-fire-*` 3개와 미리 정한 판정 기준 |
| TypeScript·Python 규칙 | 구분된 유니온, 빠짐없는 분기 검사, 브랜드 타입·`NewType` |
| `scripts/pr-wait.js` (신규) | CI 대기. 검사가 아직 등록되지 않은 것과 실패를 구분하고 `gh`·`gt` 를 고른다 |
| `tests/run-all.js` | 테스트 파일을 최대 4개까지 동시에 실행 |

가져오지 않은 것: `poteto-mode`·`tdd`·`unslop`·`swarm`·`teach`(superpowers·humanize-korean·Orca·eli5 와 겹침),
`make-bot-ui`·`setup-pstack`(Cursor 전용), `no-comments`(주석을 거의 지움), 외부 전송도 묻지 않는 자율 규칙,
`statechart`·정형 검증(지금 필요한 동시성 문제가 없음).

## 제거 이력 — 2027-01-02 (커맨드 24 → 11, 소셜 스킬 13종 수동 전환)

스킬·커맨드 사용 기록(`~/.claude.json` 의 `skillUsage`, 이 컴퓨터만)에 한 번도 없던 커맨드 16개를 읽어 보고 12개를
지웠다. `resume-session` 은 한 번 쓰였지만 `save-session` 없이는 읽을 파일이 없어 함께 지웠다(저장된 세션 파일도 0개).
남긴 4개는 `lessons`·`learn`(학습 경로), `refactor-clean`, `changelog-hook`(대신할 것이 없음)이다.

| 지운 커맨드 | 이유와 대신 쓰는 것 |
|---|---|
| `checkpoint` | stash 로 저장하면 작업 내용이 작업 트리에서 치워지는데 기록에는 HEAD 만 남았다. 내장 `/rewind`(별칭 `/checkpoint`)나 커밋을 쓴다 |
| `quality-gate` | 없앤 훅을 따라 한다고만 적혀 있고 실행할 명령이 없었다. 프로젝트의 린트·타입 검사·테스트를 직접 돌린다 |
| `skill-create` | `/learn` 과 스킬 작성 규칙이 똑같이 중복됐고 커버리지 80% 예시가 정책과 어긋났다. `/learn` 을 쓴다 |
| `plan`, `plan-prd` | 내장 `/plan`, `superpowers:brainstorming`·`writing-plans`(실제로 쓰는 쪽) |
| `save-session`, `resume-session` | 내장 `/resume` |
| `build-fix` | `superpowers:systematic-debugging` |
| `rust-test` | `superpowers:test-driven-development`, `rust-patterns`(커버리지·proptest·가짜 시간 두 줄을 옮겼다) |
| `test-coverage` | `docs/rules-reference/testing.md` 의 커버리지 기준 |
| `security-scan` | 이름이 같은 스킬. `/security-scan` 은 그대로 동작한다 |
| `update-docs`, `update-codemaps` | `tech-writer`·`readme-rule` 스킬. 코드맵은 만들자마자 낡는 문서였다 |

소셜 스킬 13종은 설명이 전체 스킬 설명 글자의 29%였는데 기록된 사용은 `post-writer` 3회뿐이었다.
`disable-model-invocation: true` 로 바꿔 `/post-writer` 처럼 입력할 때만 돈다. 자동으로 불리는지 보던 평가 사례
`hook-gen`·`hook-gen-explicit` 도 지웠다. 되돌리려면 frontmatter 의 그 줄을 지운다.

## 제거 이력 — 2026-12-25 (에이전트 35 → 10, 커맨드 35 → 24, rules 27 → 8, 훅 30 → 2그룹)

판정 기준은 **실제로 불렸는가**다. 11월 12일부터 6주간의 세션 기록에서 한 번도 불리지 않은 에이전트 24개와,
같은 일을 하는 자산이 있는 `security-reviewer` 를 지웠다. 커맨드는 8월 30일부터 직접 입력한 2,686건에 하나도
없었고, 모델이 부른 것도 `cross-review` 14회와 `feature-dev` 1회뿐이었다.

되살리기: `git log --diff-filter=D --format=%h -1 -- agents/devops.md` 로 커밋을 찾아
`git checkout <커밋>^ -- agents/devops.md`.

| 지운 에이전트 | 대신 쓰는 것 |
|---|---|
| `planner`, `architect`, `code-architect` | 내장 `Plan`(`model: "opus"`), `superpowers:writing-plans` |
| `python-reviewer`, `rust-reviewer`, `fastapi-reviewer` | `code-reviewer` 가 언어에 맞는 스킬을 읽는다 |
| `security-reviewer` | `/cross-review`, 깊이 볼 때 `security-audit` 스킬. 보안 결함 14종을 심은 코드에서 `code-reviewer` 도 3회 모두 전부 찾았다 |
| `build-error-resolver`, `rust-build-resolver`, `pytorch-build-resolver` | `superpowers:systematic-debugging`. pytorch 쪽은 폐기된 `torch.cuda.amp` 를 안내하고 있었다 |
| `tdd-guide`, `pr-test-analyzer`, `e2e-runner` | `superpowers:test-driven-development`, `e2e-testing` 스킬 |
| `performance-optimizer` | 세션이 직접. 출처가 불분명한 npm 패키지를 `npx` 로 실행하게 했고 지표도 낡았다(FID, TTI) |
| `refactor-cleaner`, `doc-updater` | `/refactor-clean`, `tech-writer`·`readme-rule` 스킬. 개발이 멈춘 `ts-prune`·`depcheck` 와 없는 스크립트를 안내했다 |
| `mle-reviewer`, `loop-operator`, `humanize-web-architect` | 없음. 각각 부를 수 없는 에이전트를 부르라고 했고, 꺼진 훅에 기댔고, 설치된 적이 없다 |
| `devops` | `deployment-patterns`·`docker-patterns`·`aws-cloud` 스킬. 비밀값 조회까지 자동 허용했다 |
| `seo-specialist`, `a11y-architect` | `seo-geo-aeo`, `frontend-patterns` 스킬 |
| `article-writer`, `content-creator`, `translator-docs` | `brand-voice`·`crosspost`·`post-writer`·`tech-writer` 스킬 |

| 지운 커맨드 | 이유 |
|---|---|
| `code-review`, `review-pr`, `python-review`, `rust-review`, `fastapi-review` | `/cross-review` 하나로 모은다 |
| `rust-build` | 부르던 에이전트가 없어졌다 |
| `loop-start`, `loop-status` | 켜던 훅이 없어졌다. Claude Code 의 `/loop`·`/goal` 을 쓴다 |
| `sessions`, `setup-pm` | 기록을 쌓고 설정을 읽던 훅이 없어졌다 |
| `harness-audit` | 부르는 스크립트가 이미 없어 동작하지 않았다 |

rules 는 언어마다 `coding-style.md` 하나로 합치고 19개를 지웠다. `hooks.md` 4개는 하네스가 없앤 편집 훅을 다시
붙이라고 했고, 나머지는 모델이 이미 아는 일반론이거나 스킬과 겹쳤다. 훅은 `docs/hooks-policy.md` 의 은퇴 이력에 있다.

남긴 에이전트도 줄였다. 결함을 심은 코드로 전후를 3회씩 비교했다.

| 에이전트 | 줄 수 | 결과 |
|---|---|---|
| `code-reviewer` | 367 → 30 | 심각한 결함은 전후 모두 전부 찾음. 덜 눈에 띄는 실제 결함은 Opus 31 → 37, Sonnet 29 → 36 (39점 만점) |
| `typescript-reviewer` | 123 → 36 | 결함 12종을 전후 모두 전부 찾음 |
| `code-explorer` | 80 → 21 | 같은 파일들을 짚고, `파일:줄` 근거가 16~17개에서 32~33개로 늘었다 |

## 통합 이력 — 2026-12-25 (65 → 61종, 개발)

같은 기준으로 개발 쪽 4개를 정리했다. 3개는 받는 쪽이 이미 대부분을 덮고 있어 빠진 몇 줄만 옮겼고, 1개는 워크로드 밖이라 그냥 지웠다. preload 는 25 → 23/35.

| 제거 | 옮긴 핵심 → 받은 곳 |
|---|---|
| `mongodb-patterns` | 트랜잭션 callback API(`with_transaction` 자동 재시도 · core API 는 재시도 없음 · 60s 한도 · 6.2+ 캐시 초과는 재시도 안 됨 · 세션 동시 사용 금지)·버전 게이트·진단 명령·안티패턴·"쓰는 인덱스와 explain 기대값 명시" → `mongodb-guideline` 의 `mongodb_connection-and-features.md`(예제도 callback API 로 교체). ESR 예외(ERS)·범위 연산자 목록 → `mongodb_index-strategy.md` |
| `mle-workflow` | `mle-reviewer` 가 체크리스트·안티패턴을 거의 그대로 갖고 있었다 — prediction contract 항목과 "무거운 MLOps 를 요구하지 않는다" 보정만 더하고 preload 제거 |
| `architecture-decision-records` | `docs/adr/NNNN-*.md` + `README.md` 인덱스 규약 · 승인 전에는 쓰지 않음 · 상태 수명주기 · 제안 신호 → `architect` 본문(예시 ADR 을 규약으로 교체). preload 제거 |
| `recsys-pipeline-architect` | 옮긴 것 없음 — 추천·랭킹 파이프라인은 오너 워크로드 밖 |

## 통합 이력 — 2026-12-25 (72 → 65종, 글쓰기·소셜)

같은 기준(모델이 스킬 없이도 하는가)에서 본문 대부분은 일반론이지만 **오너 규칙 몇 줄**이 있던 7개를 형제 스킬에 합치고 지웠다.

| 제거 | 옮긴 핵심 → 받은 곳 |
|---|---|
| `article-writing` | Hard Bans 6개·뉴스레터 시 `newsletter-voice.md` 읽기·"프로필에 없는 이유로 고쳤으면 규칙 제안 후 승인" → `brand-voice`(Long-form Drafting). `article-writer` preload 교체 |
| `content-engine` | Repurposing Flow·숏폼/YouTube/뉴스레터 규칙 → `crosspost`. `content-creator` preload 를 `[crosspost, brand-voice]` 로 |
| `tech-blogging` | 발행(canonical URL·dev.to/Medium/velog 순서) → `crosspost` Blog Cross-Posting, 한국어 블로그 글쓰기(제목 패턴·`-습니다`·식별자 영어) → `tech-writer` playbook |
| `post-formatter` | 20줄·55자·프레임워크 맵 → `post-writer` Framework mode |
| `gemini-infographic` | 거의 그대로 `graphic-designer` Style 1 에 있었다 — 임의 원문 입력·브리프 승인·4:5→1080x1350 만 추가 |
| `quote-post` | 9개 명언 옵션·15단어·출처 날조 금지·레퍼런스 재현 프롬프트 → `graphic-designer` Style 3 |
| `niche-research` | 7일 컷오프·게시일 검증·피드는 ego-browser→Orca·댓글 수집 금지·스토리 표 → `deep-research` Niche Scan Mode. 단 워크로드가 `social-content` → `research` 로 바뀐다 |

## 본문 축소 이력 — 2026-12-25 (개수는 61종 그대로)

18개 12,914줄을 1,270줄로 줄였다. 모델이 이미 아는 튜토리얼을 걷고 다섯 가지만 남겼다: 되돌리기 어려운 행위 앞의 확인 절차, 오너의 선택,
모델이 자주 틀리는 사실, 번들 자산, 스스로 재구성하지 못하는 절차. **남긴 문장은 실행하거나 공식 문서로
확인했다** — 그 과정에서 스킬이 틀리게 가르치던 것이 나왔다.

| 스킬 | 줄 수 | 바로잡은 것 |
|------|------|------|
| `deployment-patterns` | 456 → 61 | `railway up --commit` 은 없는 옵션이다. 롤백은 대시보드에서 한다. 같은 `/health` 를 liveness·readiness 에 함께 쓰던 예시도 뺐다 |
| `docker-patterns` | 373 → 56 | `postgres:18` 부터 볼륨 경로가 바뀌었다. 명령별로 무엇이 지워지는지 표로 정리 |
| `redis-patterns` | 401 → 32 | 2016년 이후 릴리스가 없는 `redlock-py` 권장 제거 |
| `aws-cloud` | 199 → 66 | App Runner(신규 고객 종료), Performance Insights, X-Ray SDK 를 권하던 문장을 현재 대안으로 교체 |
| `duckdb-patterns` | 320 → 53 | 단일 파일 `COPY` 는 옵션 없이도 덮어쓴다. 쓰는 프로세스가 있으면 읽기 전용 접속도 막힌다. CSV 표본 뒤의 소수가 조용히 반올림된다. SQL 에 S3 키를 쓰던 예시 제거 |
| `e2e-testing` | 333 → 51 | `page.click` 이 기다리지 않는다는 설명과 CSS `data-testid` 우선 권장이 공식 문서와 달랐다. Web3 절 제거 |
| `rust-patterns` | 2,540(12파일) → 68 | `rules/rust/`·`rust-reviewer` 와 겹치는 내용 제거. 릴리스 빌드의 오버플로, `broadcast` 의 `Lagged`, `clippy.toml` 테스트 예외를 실행으로 확인 |
| `frontend-patterns` | 2,635(11파일) → 53 | React Compiler 가 켜진 프로젝트에 수동 메모이제이션을 권하던 표 제거 |
| `fastapi-backend-best-practices` | 3,250(44파일) → 130 | 계약 테스트가 `summary` 누락을 못 잡던 문제(FastAPI 가 함수명으로 자동으로 채운다) 수정. `docs_url=None` 만으로는 `/openapi.json` 이 열려 있다. `arq`·`motor` 대신 현재 유지되는 것으로 |
| `python-data-analysis` | 305 → 72 | seaborn `set_theme()` 이 한글 글꼴을 되돌린다. 글꼴을 OS 별로 주석 처리하던 예제를 자동 선택으로 |
| `click-path-audit` | 245 → 62 | 다른 프로젝트의 페이지 이름이 박힌 에이전트 분할표 제거 |
| `pdf` | 132 → 81 | 폼 예제의 `auto_regenerate=False` 는 Chrome 에서 한글을 `???` 로 보이게 한다. HTML→PDF 를 하네스 규칙대로 Playwright 로 |
| `ppt-authoring` | 224 → 72 | python-pptx 의 `font.name` 은 라틴 글꼴만 바꾼다. 한글에는 `a:ea` 를 따로 넣는 함수 추가 |
| `taste-skill` | 215 → 84 | `break-keep-all` 은 없는 Tailwind 클래스라 한글 줄바꿈 규칙이 적용되지 않았다. v4 설정으로 갱신. 지어낸 수치·후기·긴급 문구를 권하던 지침 제거 |
| `prompt-optimizer` | 391 → 109 | 평가 케이스와 거의 같은 예제 교체, 구성 요소 이름을 실제 설치본과 대조 |
| `security-scan` | 170 → 54 | `scan .` 은 인자 오류다. `~/.claude` 는 심볼릭 링크 때문에 `EISDIR` 로 죽어 복사본을 스캔한다. `package-lock.json` 해시를 키로 잡는 오탐 정리 |
| `seo-geo-aeo` | 454(2파일) → 99 | 검색용·학습용 AI 크롤러 구분 추가, 구글이 쓰지 않는 `llms.txt` 는 채점 제외, 묻지 않고 Word·PDF 를 만들던 단계 제거 |
| `profile-optimizer` | 271 → 67 | 질문 JSON 견본 제거. 규격·금지 규칙은 유지 |

`evals/skills/` 케이스가 있는 스킬은 줄이기 전후를 Opus 5.6·Sonnet 5.6 으로 3회씩 쟀다(`npm run eval:skills`).
`deploy-rollback`·`docker-volume`·`redis-flush` 는 줄인 뒤에도 두 모델 모두 3/3 이다. 스킬이 없을 때 Sonnet 은
`deploy-rollback` 이 3/3 이었다가 0/3 이 되는 등 흔들렸다 — 확인 절차를 남긴 이유다.
에이전트에 자동으로 실리는 Rust·프론트엔드·FastAPI 스킬은 결함을 심은 코드를 같은 리뷰 에이전트(Sonnet 5.6)에
전후 본문으로 3회씩 리뷰시켰다. 심은 결함 검출은 Rust 30/30 → 30/30, React 32/33 → 33/33, FastAPI 26/27 → 27/27 로
떨어지지 않았다. 예전 `fastapi-reviewer` 는 `Depends` 로 보호한 라우트를 결함으로 보라고 했는데 사실과 달라 지웠다.
`prompt-opt` 는 Opus 3/3 → 5/5, Sonnet 2/3 → 4/5 다. `taste-skill` 은 같은 요청으로 전후 페이지를 만들어 렌더링해 비교했고,
새 본문은 모르는 정보를 눈에 보이는 빈칸으로 남긴다. 나머지는 평가 케이스가 없어 본문의 코드와 사실만 확인했다.


## 제거 이력 — 2026-12-25 (90 → 72종)

판정 기준은 하나 — **Bedrock 의 현재 라인업(판정 당시 5.5, 지금은 Opus·Sonnet 5.6)이 스킬 없이도 같은 행동을 하는가.** 남기는 조건은 오너
규칙 · 학습 이후 사실 · 번들 자산 · 되돌리기 어려운 행위 앞의 게이트 · 모델이 재구성하지 못하는 워크플로 중 하나다.
90개를 이 기준으로 전수 판정해 순수 일반론 18개를 걷었다(핵심만 남겨 줄이거나 다른 스킬로 합칠 후보는 별도 작업).

| 분류 | 제거한 것 | 이유 / 대체 |
|---|---|---|
| 언어 관용구·테스트 일반론 | `python-patterns`, `python-testing`, `rust-testing`, `pytorch-patterns` | 표준 관용구·pytest·cargo test 튜토리얼. 도구 기본값은 `rules/python`·`rules/rust`(paths 게이팅)에 있고 rules 에 없던 Python 기본값 2줄만 옮겼다. TDD 는 superpowers 플러그인(`tdd-workflow` 전례). `python-reviewer`·`pytorch-build-resolver` preload 제거 |
| 공식 문서로 대체 | `mcp-server-patterns` | 본문이 스스로 "최신은 공식 문서" 라고 함 → `documentation-lookup` |
| 워크로드 밖 일반론 | `ai-regression-testing`, `clickhouse-io`, `dashboard-builder`, `analysis-methodology` | Next.js·ClickHouse·Grafana 튜토리얼, 통계 교과서 수준. eval `clickhouse-insert` 도 함께 제거 |
| 다른 자산과 중복 | `codebase-onboarding`, `browser-qa`, `exa-search` | 정찰→가이드는 모델 기본 / 브라우저는 ego-browser→Orca→Playwright·`e2e-testing` / exa 사용법은 MCP 스키마·`deep-research`. `code-architect`·`code-explorer`·`deep-researcher` preload 정리 |
| 라이브러리 튜토리얼 | `docx`, `xlsx`, `video-editing` | 번들 자산 없음. 영상 합성은 `remotion-video-creation` |
| supanova 중복본 | `redesign-skill`, `soft-skill` | 같은 상류의 갈래 — `taste-skill` 하나로 |
| 작법 일반론 | `creative-writing` | POV·장면 체크리스트는 모델 기본. 워크로드(creative writing)는 그대로이고 스킬만 뺀다 |

## 제거 이력 — 2026-12-17 (116 → 90종)

새 자산(`security-audit`·emil·`aws-architecture-diagram`)과 트리거가 겹치거나, 모델이 좋아지면서
존재 이유가 사라진 스킬 26개와 `/cost-report` 커맨드를 걷었다. 다시 들이기 전에 이 표의 이유가
여전히 참인지 본다.

| 분류 | 제거한 것 | 이유 |
|---|---|---|
| 옛 모델 한계가 전제 | `output-skill`(supanova-full-output), `markdown-writing`, `iterative-retrieval` | 출력 잘림·생성 창 초과·서브에이전트 맥락 손실을 막으려던 것. 현재 모델과 fork·CLAUDE.md 상속으로 해결됨 |
| 하네스 정책과 충돌 | `plankton-code-quality` | 편집마다 PostToolUse 훅 — "Edit 훅 0개" 정책 위반 |
| 데이터 없음 | `cost-tracking`, `/cost-report` | 읽는 `~/.claude-cost-tracker/usage.db` 가 존재하지 않음 |
| 상시 rule 과 중복 | `coding-standards`, `git-workflow` | `rules/common/coding-style`·`git-workflow` 가 매 세션 로드됨 |
| 일반론 | `ai-first-engineering`, `search-first`(없는 researcher 에이전트를 부름) | 모델 기본 판단으로 충분. planner 에 "기존 도구 먼저 확인" 한 줄로 흡수 |
| 더 큰 자산에 흡수 | `fastapi-patterns` → `fastapi-backend-best-practices`, `security-review` → `security-audit` | 주제가 상위 스킬의 하위 절로 이미 있음. `fastapi-reviewer`·`security-reviewer` preload 교체 |
| 플러그인과 중복 | `motion-foundations`, `motion-patterns`, `make-interfaces-feel-better` → emil 플러그인 | 모션·UI 폴리시는 emil 이 SSOT |
| 하네스 내 중복 | `frontend-design-direction` → `frontend-design` | 공식 anthropics/skills 쪽을 남김 |
| 모델이 이미 아는 일반 지식 | `api-design`, `backend-patterns`, `error-handling`, `hexagonal-architecture`, `bun-runtime`, `nextjs-turbopack`, `regex-vs-llm-structured-text`, `content-hash-cache-pattern`, `benchmark`, `terminal-ops`, `safety-guard` | 상시 description 비용만 듦. `safety-guard` 의 핵심(무인 루프의 파괴적 명령 금지)은 `loop-operator` 본문으로 옮김 |

같은 기준이었지만 남긴 것: `cost-aware-llm-pipeline` — README 가 Bedrock 지원의 핵심 스킬로 내세운다.

## Still Placeholder Skills

None — all previously-scaffolded skills are now filled in. If new placeholders
are added later, list them here so they're easy to find and complete.
