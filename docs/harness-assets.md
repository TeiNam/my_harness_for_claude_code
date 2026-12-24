# Harness Assets — 스킬·에이전트 카탈로그

> CLAUDE.md 에서 옮겨온 상세 목록. 스킬·에이전트를 추가·정리·중복 확인할 때 읽는다.
> 설치된 스킬의 `description` 은 이미 매 세션 로드되므로, 이 문서는 *어떤 자산이 왜 있는지*와
> 워크로드 매핑을 기록하는 용도다.

## High-value Agents

- `article-writer` — long-form articles, guides, blog posts, newsletters in distinctive voice
- `content-creator` — platform-native social content (X, LinkedIn, newsletter, video scripts)
- `devops` — AWS / Docker / Terraform / K8s; always plans/dry-runs before mutations
- `translator-docs` — Korean / English bidirectional translation + README/API docs
- `deep-researcher` — multi-source web research with citations

The longer reviewer/architect agents (`code-reviewer`, `python-reviewer`, `typescript-reviewer`, `rust-reviewer`, `architect`, etc.) are kept alongside shorter counterparts — they overlap but are more detailed.

### Model Routing (per-agent model tiers)

Agents declare `model:` as an **alias** (`opus` / `sonnet` / `haiku`), never a pinned version ID, so the fleet follows model upgrades without a mass re-tag. Current lineup: `opus`→**Opus 5.5** (기본 effort `medium`; refusal 시 폴백 규칙은 model-routing.md), `sonnet`→**Sonnet 5.5**, `haiku`→**Haiku 5.5**(Bedrock 은 `ANTHROPIC_DEFAULT_HAIKU_MODEL` 핀 필요), `fable`→**Fable 5.2**(Opus 위 티어, 토큰당 2× Opus — **frontmatter 상시 배정 금지**). Fable 의 역할은 ① Opus 가 못 푼 난제의 단독 해결 ② 오케스트레이션 마스터 ③ 최종 판정 1콜이고, Opus 위 사다리는 **effort 먼저**(`high`→`xhigh`) → `fable` → 그다음은 위가 아니라 **옆(Codex, 다른 모델 패밀리)** 으로 간다. Fable 세션 운영 규칙은 `skills/fable-mode/`. The authoritative policy (task tables, agent-class map, orchestration, Codex handoff) is `docs/rules-reference/model-routing.md`; `commands/model-route.md` and `/model-route` defer to it. **티어 결정 기준은 "박스가 열려 있는가"다** — 추론 깊이는 *답의 형태가 미정일 때만* 값을 한다. 기준(taxonomy·rubric)이 이미 주어졌거나 원인·해결이 이미 확정된 상태에서 실행만 하는 일은 탐색 공간이 없으므로 `sonnet` 이면 충분하다. **닫힌 박스 → `sonnet`**: 주어진 체크리스트 대조 스캔, 탐지 리포트대로 윤문, 원인이 밝혀진 버그의 수리 구현, 빌드·타입 에러 수리, codemod, PR/CHANGELOG 초안. **열린 박스 → `opus`**: 설계(`architect`·`planner`·`code-architect`), 원인이 *아직* 모르는 진단, 의미·사실 보존 판정(`humanize-finalizer`·`tech-fidelity-auditor`), taxonomy 가 아직 못 덮은 것 발견(`doc-clarity-reviewer`·taxonomist), 보안·적대적 리뷰, 다출처 종합(`deep-researcher`). **`haiku`**: 기계적 고빈도(`doc-updater`·`docs-lookup`). 함정 둘 — ① "중요한 파이프라인이니 전부 opus" (중요도 ≠ 추론 깊이; 40패턴 taxonomy 대조는 lookup 이다) ② "수리니까 sonnet" (원인이 *확정된 뒤에만* 참 — 원인 찾기는 열린 박스). **파이프라인이 아니라 단계별로 태깅한다** — detect→fix→judge 는 `sonnet`→`sonnet`→`opus`, opus×3 이 아니다. 두 축이 충돌하면(닫힌 박스인데 미스 비용이 큼) 미스가 이긴다 — 평균이 아니라 최악 비용으로 고른다. Opus 5.5·Fable 5.1 은 서브에이전트를 적극 생성하고(불필요한 fan-out 은 프롬프트로 캡), Opus 5.5 는 무인 루프에서 텍스트만으로 턴을 끝내며, Fable 5.1 은 병렬 도구 호출이 들쭉날쭉하고 작은 수정에도 파일 전체를 다시 쓰는 경향이 있다 — 행동 차이 전문은 model-routing.md. 별칭 해석은 프로바이더마다 다르다(Bedrock 에서 `sonnet` 은 핀하지 않으면 Sonnet 4.5). **서브에이전트를 Codex 에 맡기는 기준** — Codex 가 이기는 건 *독립성*과 *노가다*이지 하네스 맥락이 아니다. Codex 로 보낼 것: ① Claude 가 쓴 코드의 적대적 리뷰(Claude 가 Claude 를 보면 blind spot 이 상관돼 있다 — 패밀리를 바꾸는 것만이 상관을 끊는다) ② Claude 두 시도가 갈렸을 때 tie-break(세 번째 Claude 의견은 앞의 둘과 상관됨) ③ 대규모 기계적 편집(rename·codemod — Opus 컨텍스트를 아낀다) ④ 루프에 빠졌을 때 두 번째 진단. Claude 서브에이전트에 남길 것: 하네스 맥락(rules·skills·워크로드 태그·프로젝트 관례)이 필요한 일, 도구 오케스트레이션, 한국어 산출물 — Codex 는 이 전부를 cold 로 시작한다. 철칙: **Codex 를 유일한 독자로 두지 않는다** — Codex 만 지적한 건 Claude 가 코드로 확인해야 하고, 두 패밀리가 독립적으로 잡은 것이 고신뢰 항목이다. 설치는 `docs/plugin.md` 의 codex 플러그인(`codex:rescue`). **frontmatter 규약 2건**(2026-08-30) — ① rubric 스킬은 `skills:` 로 preload 한다(전문 주입, 36/44 적용). 워크로드 정합이 필수이고(agent workloads 와 교집합, 또는 항상 설치되는 `core`), "있으면 좋은" 것은 넣지 않는다 — 매 호출 비용이다(평균 ~10KB ≈ 2.7k tok). ② `effort:` 는 양 극단에만 박는다 — opus 열린 박스 `high`, 회복 불가 미스도 `high`(Opus 5 시절 `xhigh` — effort 레벨 이름은 모델 상대적이라 Opus 5.5 `medium` ≈ Opus 5 `high`, 2026-09 한 칸 내림), haiku 기계적 `medium`(Haiku 5.5 의 `low` 는 긴 에이전트 프롬프트에서 검색·검사를 건너뛴다), sonnet 중 원인·스펙이 확정된 코딩 실행자 5종(`build-error-resolver`·`rust-build-resolver`·`refactor-cleaner`·`e2e-runner`·`tdd-guide`)은 `medium` 고정(Sonnet 5.5 공식 권장: 잘 정의된 에이전트 코딩 = `medium`; `low` 는 검증을 건너뛰고, 상속하면 `/effort xhigh` 세션이 린트 수리를 `xhigh` 로 돌린다), 나머지 sonnet 은 미지정으로 세션 effort 를 상속한다(판단형에 중간을 박으면 사용자의 `/effort` 와 싸운다). 전문은 `docs/rules-reference/agents.md` → Frontmatter Conventions.

## High-value Skills for Owner's Workloads

Filled-in (real content, not placeholder):

- **DB (NoSQL)**: `skills/mongodb-guideline/`, `skills/dynamodb-guideline/` — schema / index / sharding / connection
- **Frontend**: `skills/obsidian-plugin-develop/` (automated-review rules from `eslint-plugin-obsidianmd`, declarative settings 1.13+, i18n, release + community directory checklist — synced 2026-11-13 against obsidian 1.14.4; example code is verified with tsc + the official linter), `skills/vite-patterns/`, `skills/frontend-patterns/`, `skills/frontend-design/` (origin: anthropics/skills — aesthetic direction, typography, anti-template judgment)
- **Supanova (한글 랜딩페이지 디자인 엔진)**: `skills/taste-skill/` — origin: supanova-design-skill-main (based on Leonxlnx/taste-skill). Standalone HTML + Tailwind CDN 랜딩페이지를 한글 우선(Pretendard, `word-break: keep-all`, 자연스러운 한국어 카피)으로 생성/리디자인. `taste-skill` 상단에 `DESIGN_VARIANCE`/`MOTION_INTENSITY`/`VISUAL_DENSITY`/`LANDING_PURPOSE` 4개 설정값. 새 페이지·기존 페이지 개선 모두 `taste-skill` 하나로 한다(`redesign-skill`·`soft-skill` 은 같은 상류의 중복본이라 2026-12-25 제거). `frontend` 워크로드.
- **SEO/GEO/AEO**: `skills/seo-geo-aeo/` (origin: SNLabat/SEO-GEO-AEO-Skill) — URL 하나로 SEO·GEO(생성형 검색엔진)·AEO(답변엔진) 3축 감사, Word/PDF 리포트 산출. `frontend` 워크로드. (harness 자체 `skills/seo/` 는 이 스킬의 부분집합이라 2026-07-31 제거됨 — SEO 작업은 이 스킬 하나로 통합.)
- **AI**: `skills/claude-api/` (Anthropic SDK), `skills/foundation-models-on-device/`, `skills/cost-aware-llm-pipeline/`, `skills/aws-bedrock/`, `skills/realtime-stt-huggingface/`, `skills/ai-tui/`
- **AI TUI (터미널 에이전트 초기화면·두뇌)**: `skills/ai-tui/` — Claude Code·stocker 스타일 터미널 AI 에이전트의 초기화면(배너·로고·입력창·힌트바 6요소)과 두뇌(프롬프트·스킬·MCP·사용룰)를 세팅하는 크로스 언어 레퍼런스. `references/` 4종 — 언어별 3종(`node-pi-tui`, `rust-ratatui`, `python-textual`)과 언어 중립 `agent-brain-setup`. 유지형(pi-tui/textual) vs 즉시형(ratatui) 렌더링 차이와 ANSI 폭 함정을 언어별로 대비. `${CLAUDE_SKILL_DIR}` 토큰 치환. `ai`·`nodejs`·`rust`·`python-backend` 워크로드로 통합.
- **Codex (교차 모델 세컨드 오피니언)**: codex **플러그인**(openai/codex-plugin-cc — 설치는 `docs/plugin.md`) — `codex:rescue` 스킬·`codex:codex-rescue` 에이전트로 다른 모델 패밀리의 독립적 리뷰(adversarial 검토)·tie-break·대규모 기계적 편집 오프로드. 하네스 자체 `skills/codex-cli` 는 플러그인과 중복이라 제거됨(2026-07-26). Codex 출력은 검증 대상인 제안이지 정답 아님.
- **문서 생성 (PDF)**: `skills/pdf/`(pypdf 읽기·병합·폼필·분할, reportlab/weasyprint 생성, CJK 폰트 등록). `docx`·`xlsx` 는 라이브러리 튜토리얼뿐이라 2026-12-25 제거 — 모델이 python-docx·openpyxl 로 직접 처리한다. 슬라이드는 `ppt-authoring`+`frontend-slides`.
- **다이어그램 생성**: `archify` 는 2026-09-25 하네스 밖으로 뺐다 — 상류(tt-a1i/archify)가 Claude 플러그인이 아니라 skills CLI 로 배포하고(`npx skills add tt-a1i/archify -g`) 갱신이 잦아, 2.5MB·77파일 벤더링이 매번 뒤처졌다. 설치는 `docs/plugin.md` 참고. 하네스에는 `skills/drawio-diagram/`(draw.io/mxGraph XML, MCP 검증 루프)이 남는다 — archify 는 self-contained HTML 산출, drawio 는 .drawio 파일 산출.
- **Cloud**: `skills/aws-cloud/` (IAM, S3, Lambda, ECS/Fargate, RDS, networking, cost guardrails)
- **FinOps**: `skills/aws-finops/` — FinOps Foundation Framework(Inform/Optimize/Operate) + AWS Cost Management(Cost Explorer·CUR·Budgets·Anomaly, 태깅·Cost Categories, Savings Plans vs RI, Compute Optimizer, 단위경제학, showback/chargeback). `finops` 워크로드. AWS 청구서·커밋먼트 계층 담당(인프라 구성은 `aws-cloud`, LLM 토큰비용은 `cost-aware-llm-pipeline`).
- **Backend**: `skills/fastapi-backend-best-practices/` (api-design, async-patterns, deployment, domain-modeling, project-structure, security, testing), `skills/rust-patterns/`
- **Fable 운영 (`core`)**: `skills/fable-mode/` — Fable 5.2 세션의 역할(단독 난제 해결·오케스트레이션 마스터·최종 판정)과 공식 Fable 5.2 지침에 맞춘 운영 규칙, 위임 브리프 양식, Opus→Fable 승격 기준. Fable 세션에서 모델 미지정 서브에이전트가 Fable 을 상속하는 비용 함정을 막는다(실측). `evals/skills/fable-*` 로 측정.
- **README 배지 (`core`)**: `skills/readme-rule/` — README 생성·업데이트 때 상단을 배지 → 한 문장 설명 → GIF/데모 → 복붙되는 Quick Start 순서로 구성하고, 프로젝트 파일에서 실제 쓰는 기술만 배지로 올린다. 후원 배지는 origin owner 가 `teinam` 일 때만. 옛 `docs/rules-reference/readme-rule.md` 를 스킬로 옮겼다(문서는 읽으라고 적어둬야만 쓰였다).
- **보안 감사 (`core`)**: `skills/security-audit/` (origin: cloudflare/security-audit-skill, MIT — 2026-12-13 상류 `b76cf16` 을 벤더링) — 코드베이스 전체 감사(unit review → 두 번째 에이전트의 검증 → cross-unit pass), 변경 1건 diff review(CI 게이트 포함), 위협 모델 초안, 6단계 감사. 방금 쓴 코드를 보는 `security-reviewer`(이 스킬을 preload), `.claude` 설정을 스캔하는 `security-scan` 과 층이 다르다 — 기존 코드에서 결함을 찾아 독립 검증하는 감사 워크플로다. **상류 파일은 고치지 않는다**: 상류 스크립트가 마크다운을 줄 단위로 파싱해 프롬프트 패킷을 만들기 때문이다. 그래서 `validate-skills` 의 레이아웃 검사·`--fix-toc`(`VENDORED_SKILLS`)와 ESLint 에서 제외했고, `.gitattributes` 로 LF 를 고정했다. 하네스가 더한 것은 셋뿐이다 — `SKILL.md` frontmatter 의 `origin`·`workloads` 두 줄, MIT `LICENSE`, 상류 테스트(`*.test.cjs`·`*.test.py`) 제외(픽스처에 든 U+202E 가 `check-unicode-safety` 에 걸린다). 갱신할 때는 상류를 덮어쓴 뒤 이 셋을 다시 적용한다: `D=$(mktemp -d) && git clone --depth 1 https://github.com/cloudflare/security-audit-skill.git "$D" && rm -rf skills/security-audit && cp -RL "$D/skills/security-audit" skills/security-audit && cp "$D/LICENSE" skills/security-audit/ && find skills/security-audit -name '*.test.*' -delete` (frontmatter 두 줄은 그 뒤에 손으로 다시 넣는다). 하네스는 스킬을 심볼릭 링크로 설치하므로 `plan-units.cjs` 가 "symlink 로 도달했다"는 경고를 낸다 — 경고가 안내하는 대로 실제 경로를 `SKILL_DIR` 로 쓰고, 감사 도중에는 하네스 레포를 pull 하지 않는다. 전체 감사는 리뷰어 에이전트를 수십 개 띄우고(상류 실측: 중간 규모 레포 1~2.5시간·$17~51) 리뷰어가 세션 모델을 그대로 쓰므로, Fable 세션이 아니라 Opus 세션에서 돌리거나 모델을 지정한다.
- **Writing**: `skills/brand-voice/`, `skills/crosspost/`, `skills/frontend-slides/`, `skills/ppt-authoring/`, `skills/tech-writer/`
- **Tech Writer (기술 문서 작성·윤문)**: `skills/tech-writer/` — 한/영 기술 문서를 새로 쓰거나(write) 기존 초안을 윤문(polish)하는 오케스트레이터. `references/` 3종(quick-rules, tech-doc-taxonomy, tech-writing-playbook)과 전용 에이전트 5종(`tech-doc-writer`, `doc-clarity-reviewer`, `doc-quality-detector`, `tech-fidelity-auditor`, `tech-writer-monolith`)을 둔다. `${CLAUDE_SKILL_DIR}` 토큰 치환으로 경로 독립. `writing` 워크로드로 통합.
- **Humanize (한글 AI 티 제거)**: 2026-09-25 상류 공식 플러그인 `humanize-korean@im-not-ai` 로 이관했다(스킬 4 + 에이전트 9, 상시 ~988 tok). 하네스 사본이 동기화 PR(#44·#48)을 거듭해도 상류보다 뒤처졌기 때문이다(이관 시점 monolith 14줄·taxonomist 10줄 차이). 커맨드는 `/humanize-korean:humanize`·`humanize-redo`·`humanize-scan`. 잃은 것: 하네스가 덧붙이던 `effort`·`skills:` preload·`tools` 제한·`workloads` 게이팅 — 모델 티어는 상류 frontmatter 를 따른다. 하네스에는 상류에 없는 `humanize-web-architect`(lab, 웹 확장 설계)만 남긴다.
- **Social Content (LinkedIn 개인 브랜딩 콘텐츠 제작)**: origin: charlie947/social-media-skills. 기술 문서/블로깅용 `writing` 워크로드와 분리했으므로 글쓰기 카테고리에서 "기술 문서"만 고르면 이 13종은 끌려오지 않는다. 설치 시 글쓰기 › 소셜 상세 tier(`--writing-social=`)로 파이프라인 단계별 3그룹을 골라 담는다 — **`social-voice`**(`voice-builder`(voice.md/about-me.md 생성), `newsletter-voice`, `profile-optimizer`) → **`social-content`**(콘텐츠 제작·검증: `post-writer`(프레임워크 모드 포함), `hook-generator`, `content-matrix`, `pinned-comment`, `reels-scripting`, `post-scorer`, `analytics-dashboard`) → **`social-visual`**(`graphic-designer`(화이트보드·브랜드 인포그래픽·명언 그래픽), `gemini-carousel`, `youtube-thumbnail`). `reels-scripting`은 `APIFY_API_TOKEN`·`GOOGLE_AI_API_KEY` 환경변수 필요.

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

## 제거 이력 — 2026-12-25 (90 → 72종)

판정 기준은 하나 — **Bedrock 의 Opus·Sonnet·Haiku 5.5 가 스킬 없이도 같은 행동을 하는가.** 남기는 조건은 오너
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
