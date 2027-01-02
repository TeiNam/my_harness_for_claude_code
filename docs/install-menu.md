# Workload-based Install — 메뉴 구조 상세

> CLAUDE.md 에서 옮겨온 상세. 설치 메뉴·워크로드 키·자산 선정을 손볼 때 읽는다.

## Workload-based Install (2-tier 메뉴)

설치는 **도메인 축 6개 톱레벨 카테고리**(**dev / cloud / ai / data / research / writing**) 와 중분류(sub-옵션)·상세로 결정되는 **3단계(대분류→중분류→소분류)** 메뉴다. sub-옵션이 곧 워크로드 키와 매칭되어, 예컨대 "데이터 → MongoDB" 만 골랐을 때 DynamoDB 가이드까지 끌려오지 않는다. 대분류 구성:
  - **dev**(개발): frontend · 백엔드(python-backend/rust/nodejs) · 플러그인(obsidian/chrome/claude)
  - **cloud**(AWS 운영): 인프라·컨테이너(cloud+devops) · finops · integration
  - **ai**: ai(Bedrock·SageMaker·Kendra 등)
  - **data**: 분석(python-data/data-analysis) · 설계(mongodb/dynamodb/aws-rds)
  - **research**(리서치·리포트): 웹 검색(research) · 기술 리포트(report=tech-writer)
  - **writing**(글쓰기): 일반 글쓰기(writing) · 소셜(상세 3그룹 `social-voice`/`social-content`/`social-visual`)
  상세 tier(3단째)는 자산이 많은 writing.social(17) 한 중분류에만 붙였고, 나머지는 leaf(3단계 미진입)다. 옛 카테고리(backend/plugin/data-design/data-analysis 톱레벨)는 이 도메인 축으로 재편되면서 dev·data 등으로 흡수됐다.

- 톱레벨 카테고리 → sub-옵션 → 상세(`detailOptions`) 매핑은 `scripts/install/menu.js` 한 곳에서 정의된다. `detailOptions` 는 leaf 가 될 수 있는 노드(subOptions 없는 category, 또는 subOption)에 부착한다.
- 워크로드 키 카탈로그는 `scripts/install/workloads.js` (`ai, aws-rds, cloud, core, data-analysis, devops, dynamodb, finops, frontend, integration, mongodb, nodejs, obsidian, plugin-chrome, plugin-claude, python-backend, python-data, report, research, rust, social-content, social-visual, social-voice, writing`). `core` 는 **최소 baseline**(범용 에이전트·스킬, MCP 없음)만 담고, 메뉴 경로에서는 여기에 `writing`·`report` 가 더해진다(`menu.js` 의 `ALWAYS_INCLUDED` — 글·문서 작업 비중이 높아 고르지 않아도 따라온다). `--workload=` 로 직접 지정하면 이 baseline 은 적용되지 않는다. AWS MCP 분류용 키 — `devops`(IaC·컨테이너·서버리스·관측성)·`finops`(비용·요금)·`integration`(SNS·SQS·MQ·Step Functions)·`aws-rds`(Aurora·RDS·DSQL·Keyspaces — MCP 분류 전용이고 설치 자산은 없다)·`data-analysis`(Glue·Athena·Redshift·Neptune) — 로 `cloud` 통짜 바구니를 막는다. `research`(exa·deep-researcher, 웹 검색·자료조사)·`report`(tech-writer 계열, 기술 리포트)는 각각 core·writing 에서 분리했다. `expandAliases()` 는 옛 통짜 키를 하위 키로 확장하는 자리이며 현재 ALIASES 는 비어 있다(마지막 별칭 `apple` 은 Apple 스킬 제거와 함께 사라졌다). `lab` 은 메뉴에 노출되지 않는 수동 전용 키로 (`--workload=...,lab`), humanize 메타 에이전트 격리에만 쓴다.
- 설치 시작 시 `scripts/install/check-global.js` 가 글로벌 baseline 상태(`absent`/`outdated`/`current`)를 판정한다 — `$CLAUDE_HOME/_harness-manifest.json`(설치 종료 시 `manifest.js` 가 기록: version·workloads·installedAt) 의 버전을 repo `VERSION` 과 비교. 심볼릭 설치는 멱등이라 세 상태 모두 링크 루프를 그대로 태우고, 사용자에겐 상태만 알린다.
- 진입점은 `scripts/install/select-workloads.js` 로, 다음 셋 중 하나를 자동으로 고른다:
  - 메뉴 CLI 플래그(`--category=`, `--dev=`, `--data=`, `--writing-social=` …) 가 있으면 비대화형으로 그 값 사용
  - 인자가 없고 TTY 면 방향키 체크박스 3단계 메뉴(`scripts/install/checkbox-prompt.js`, 의존성 0)
  - 그 외엔 `--all` 폴백
- 결정된 워크로드는 `scripts/install/select-assets.js` 로 넘어가 자산 frontmatter `workloads:` 와 교집합 매칭 → `kind\tsource\ttarget` 라인 출력 → install.sh / install.ps1 가 파일별 심볼릭 링크로 `$CLAUDE_HOME/<kind>s/_harness/...` 에 설치한다. 워크로드 흐름에 들어오는 kind 는 **agent·command·skill·rule** 4종뿐이다.
- **워크로드 외(hooks·mcp) 추가 설치 프롬프트**: hooks·mcp 는 워크로드 분류 밖(별도 파일, 통째 설치)이라, 워크로드 자산 설치 후 **TTY 면 두 번 물어본다** — (1) hooks 를 settings.json 에 머지할지, (2) MCP proxy 를 `docker compose up -d` 로 기동할지. 둘 다 기본값 N. `--with-hooks`(`-WithHooks`) 를 주면 hooks 는 묻지 않고 바로 머지하고, `--with-mcp`(`-WithMcp`) 를 주면 MCP proxy 를 묻지 않고 바로 기동한다(둘 다 비대화형에서도 동작; docker/데몬/compose 미비 시 경고만 하고 넘어감 — `setup_mcp_proxy`/`Set-McpProxy`). `--no-extras`(`-NoExtras`) 또는 비대화형(파이프/CI)이면 프롬프트를 건너뛰고 워크로드만 설치(기존 동작 보존). MCP 는 proxy-first(`mcp-configs/proxy/` compose 스택)이고, 클라이언트 `.mcp.json` 은 프록시 서버를 `localhost:9090/<서버>/mcp` URL 로, 로컬 서버(sentry·playwright)는 직접 명령으로 참조한다.
- repo-root 링크 `$CLAUDE_HOME/_harness` 는 항상 생성된다 — `hooks/hooks.json` 의 inline bootstrap 이 root 후보로 본다. 부트스트랩 우선순위: `$CLAUDE_PLUGIN_ROOT` → `$CLAUDE_PROJECT_DIR/.claude(_harness)` → `$HOME/.claude(_harness, plugins/_harness)`. 따라서 `CLAUDE_HOME` 을 프로젝트 로컬로 둬도 (예: `$PWD/.claude`) `CLAUDE_PROJECT_DIR` 만 주입되면 동작한다.
- `--with-hooks` 로 hooks 를 머지하고 `CLAUDE_HOME` 이 `$HOME/.claude` 가 아닌 경우, 일부 환경 (CLAUDE_PROJECT_DIR 미주입 등) 을 위한 안전망으로 `$HOME/.claude/_harness` 보조 링크가 함께 생성된다. 끄려면 `--no-home-link` (`-NoHomeLink`).
- 자산 추가: 파일을 두고 frontmatter 에 `workloads: [...]` 만 적으면 끝. 휴리스틱에 맡길 수도 있다. 일괄 재태깅은 `node scripts/install/tag-assets.js --apply --force`.
- 저수준 모드: `--workload=python-backend,mongodb` 를 직접 지정하면 메뉴를 무시하고 그 값만 사용한다.
- **드리프트 점검**: `npm run check-drift [-- --workload=core]` (= `scripts/install/check-drift.js`). `--workload` 미지정 시 `$CLAUDE_HOME/_harness-manifest.json` 의 설치 워크로드를 기본값으로 사용한다(매니페스트 없으면 전 그룹) — 수동 전용 `lab` 그룹이 영구 오탐 드리프트로 잡히는 것을 방지. 선택 워크로드 기준으로 "레포가 깔아야 할 자산" vs "실제 `$CLAUDE_HOME` 심볼릭"을 대조해 missing / wrong-target / broken / not-a-link / **orphan**(레포가 더 이상 선언하지 않는 링크)을 보고하고 drift 가 있으면 exit 1 + 복구 명령을 안내한다. orphan 중 **대상이 사라진 것(dangling)은 다음 설치가 자동으로 걷는다**(`install.sh` 의 `prune_dangling_links`) — 나머지는 `--uninstall` 이 필요하다. 읽기 전용 — 링크를 만들거나 지우지 않는다. "자산은 옛 상태로 stale 인데 훅만 풀 주입" 같은 어긋남을 한 방에 드러내려는 용도(과거 글로벌이 거의 비어 있었던 사고의 재발 방지).
- 테스트: `tests/scripts/install/{workloads,menu,select-workloads,select-assets,tag-assets,merge-hooks,manifest,check-global,checkbox-prompt}.test.js`.

> 아래 두 절은 README 에서 옮겨왔다. 설치 명령을 쓸 때 읽는다.

## 설치 명령과 옵션

전제: Node.js >=22, MCP 를 쓰려면 Docker. 스킬이 쓰는 Python 은 uv 가 설치·관리합니다.

설치는 **도메인 축 6개 톱레벨 카테고리**(**개발 / 클라우드·인프라 / AI / 데이터 / 리서치·리포트 / 글쓰기**) 에서 시작합니다. 각 카테고리에서 중분류(sub-옵션: 언어·엔진·영역) 를 다중 선택하고, 자산이 많은 중분류(writing.social)만 상세 3그룹으로 한 단계 더 세분화합니다. 선택한 sub-옵션을 워크로드 키로 변환해, 그 키와 교집합인 자산만 `~/.claude/` 에 파일별 심볼릭 링크로 설치합니다. 저장소에서 수정한 내용은 즉시 반영됩니다.

### 대화형 메뉴

```bash
./install.sh                                    # 3단계 방향키 체크박스 메뉴를 띄움
```

방향키 체크박스로 고릅니다: `↑`/`↓` 이동, `space` 토글, `a` 전체, `enter` 확정. 흐름은 3단계입니다 — **대분류(카테고리) → 중분류(sub-옵션) → 상세(있을 때만)**. 상세 tier 는 자산이 많은 카테고리(**글쓰기 › 소셜** = 보이스/콘텐츠/시각)에만 나타나며, 나머지는 중분류에서 바로 끝납니다. 각 단계에서 아무것도 안 고르면 그 단계 전체를 고른 것으로 처리합니다.

설치는 먼저 **글로벌 baseline 상태**(`absent`/`outdated`/`current`)를 검사해 알려줍니다 — 매니페스트(`~/.claude/_harness-manifest.json`)의 버전을 저장소 `VERSION` 과 비교하며, 없거나 오래됐으면 새로 깔고 최신이면 선택 워크로드만 반영합니다.

### CLI 플래그 (비대화형)

대화형 없이 같은 결과를 얻으려면:

```bash
./install.sh --all                              # 모든 카테고리 · 모든 sub-옵션
./install.sh --dev=python                       # FastAPI 등 파이썬 백엔드만
./install.sh --dev=frontend,python              # 프론트 + 파이썬 백엔드
./install.sh --cloud=infra,finops               # AWS 인프라·컨테이너 + 비용
./install.sh --data=duckdb,python-data          # DuckDB + 파이썬 분석
./install.sh --data=mongodb                     # MongoDB 가이드라인만 (DynamoDB 제외)
./install.sh --dev=obsidian                     # Obsidian 플러그인 + 프론트
./install.sh --research=websearch               # 웹 검색·자료조사 (exa·brave·deep-researcher)
./install.sh --research=report                  # 기술 리포트 작성·검증 (tech-writer)
./install.sh --writing=general                  # 글쓰기 — 일반 글쓰기만 (LinkedIn 콘텐츠 제외)
./install.sh --writing=social                   # 글쓰기 — 소셜 콘텐츠(LinkedIn) 전체
./install.sh --writing-social=voice,content     # 소셜 — 보이스 + 콘텐츠 제작만 (시각 자산 제외)
```

| 카테고리 | sub-옵션(중분류) | 상세 (3단계) |
|---|---|---|
| `dev` | `frontend`, `python`(→ `python-backend`), `rust`, `nodejs`, `obsidian`(→ `obsidian`+`frontend`), `chrome`·`claude`(예약) | — |
| `cloud` | `infra`(→ `cloud`+`devops`), `finops`, `integration` | — |
| `ai` | `llm`(→ `ai`) | — |
| `data` | `duckdb`, `python-data`, `aws-analytics`, `mongodb`, `dynamodb`, `aws-rds` | — |
| `research` | `websearch`(→ `research`), `report` | — |
| `writing` | `general`(→ `writing`), `social` | `social`: `voice` / `content` / `visual` (`--writing-social=`) |

> sub-옵션 플래그(`--dev=...` 등)를 명시하면 해당 카테고리를 자동으로 활성화하므로 `--category=` 는 생략해도 됩니다. 상세 플래그(`--writing-social=`)도 마찬가지입니다.

### 그 외 옵션

```bash
./install.sh --update                           # 지난번 워크로드 그대로 갱신 (npm run update = git pull + 이것)
./install.sh --dry-run                          # 변경 없이 미리 보기
./install.sh --uninstall                        # 모두 제거 (선택과 무관하게 전체 정리)
./install.sh --force                            # 기존 파일 덮어쓰기
./install.sh --with-hooks                       # 묻지 않고 ~/.claude/settings.json 에 훅 병합
./install.sh --with-hooks --dry-run             # 병합 결과 미리 보기
./install.sh --with-hooks --uninstall           # 하네스가 추가한 훅만 정리 (사용자 훅 보존)
./install.sh --with-mcp                          # 묻지 않고 MCP proxy 기동 (docker compose up -d)
./install.sh --no-extras                        # 워크로드 외(hooks·mcp) 프롬프트 건너뛰기
```

선택한 워크로드(agent·command·skill·rule)를 설치하고, **워크로드 밖인
hooks·mcp 는 설치 후 대화형 터미널(TTY)일 때 추가 설치할지 물어봅니다.** 이미
하네스 훅을 쓰고 있으면 묻지 않고 새 버전에 맞춥니다. `--with-hooks` 를 지정하면 hooks 를 묻지 않고 바로 병합하고, `--with-mcp` 를 지정하면 MCP proxy 를 묻지 않고
바로 기동합니다(둘 다 비대화형에서도 동작). `--no-extras` 또는 비대화형(CI·파이프)
이면 프롬프트 없이 워크로드만 설치합니다.

저수준 워크로드 키를 직접 다루고 싶으면 `--workload=python-backend,mongodb` / `--skip-workload=ai,nodejs` 도 그대로 씁니다 (메뉴 플래그보다 우선).

### Windows

```powershell
.\install.ps1                                                         # 대화형 (Windows Terminal)
.\install.ps1 -All
.\install.ps1 -Dev frontend,python
.\install.ps1 -Data mongodb,dynamodb -WithHooks
.\install.ps1 -Cloud infra,finops                                     # AWS 인프라·컨테이너 + 비용
.\install.ps1 -WithMcp                                                # 묻지 않고 MCP proxy 기동 (docker compose up -d)
.\install.ps1 -WritingSocial voice,content                            # 소셜 상세 — 보이스 + 콘텐츠
```

Windows 10+ + Developer Mode 또는 관리자 권한이 필요합니다 (심볼릭 링크).

### 자산 분류 방식

각 자산의 그룹은 frontmatter 의 `workloads:` 키가 결정합니다 (`workloads: [python-backend]`, `workloads: [obsidian, frontend]` 등). 키가 없거나 frontmatter 자체가 없는 파일은 `scripts/install/workloads.js` 의 휴리스틱이 폴백으로 분류합니다 (rules/ 는 부모 폴더 기준). 일괄 재태깅은 `node scripts/install/tag-assets.js --dry-run` 으로 미리보고 `--apply` 로 적용합니다.

전체 워크로드 키 목록: `ai, aws-rds, cloud, core, data-analysis, devops, dynamodb, finops, frontend, integration, mongodb, nodejs, obsidian, plugin-chrome, plugin-claude, python-backend, python-data, report, research, rust, social-content, social-visual, social-voice, writing` (그 외 메뉴 비노출·수동 전용 키 `lab`).

훅 병합은 **선언적**입니다 — 실행 후 하네스 소유분은 머지한 집합과 정확히 일치하고, 은퇴한 훅은 자동으로 걷힙니다. 소유권은 `id` 가 아니라 **어떤 스크립트를 부르는가**로 판정하므로(Claude Code 가 `settings.json` 을 재작성할 때 `id` 를 떨어뜨립니다) 사용자·서드파티 훅은 보존됩니다. 변경 전 `settings.json.bak.<ISO>` 백업을 남깁니다. 판정 기준과 은퇴 이력은 `docs/hooks-policy.md`.

## 환경 변수

`.env.example`에 정리된 변수만 사용합니다 — 실제 값은 절대 커밋하지 않습니다.

| 변수 | 용도 |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic API |
| `OBSIDIAN_API_KEY` | MCP obsidian 서버 (프록시 `mcp-configs/proxy/.env`) |
| `BRAVE_SEARCH_API_KEY` | MCP brave-search 서버 (프록시 `mcp-configs/proxy/.env`) |
| `CLAUDE_HOME` | 기본값 `~/.claude` 재정의 |
| `HARNESS_HOOK_PROFILE` | `strict` 면 기본 브랜치 푸시를 묻지 않고 막음 (기본 `minimal` 은 확인) |
| `HARNESS_DISABLED_HOOKS` | 비활성화할 훅 ID 목록(쉼표 구분) |
| `HARNESS_ALLOW_MAIN_PUSH` | `1` 이면 기본 브랜치 푸시를 그대로 보냄 |

훅 동작은 환경 변수만으로 조정합니다. 자세한 키 목록은 [hooks/README.md](../hooks/README.md)를 참고하세요.
