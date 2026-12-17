# 동반 플러그인

하네스 설치 스크립트는 플러그인을 **건드리지 않는다** (`install.sh` 는 agent·command·skill·rule
심볼릭 링크와 hooks·mcp 프롬프트까지만 담당). 아래 명령은 손으로 실행한다.

설치된 13종(스킬형 11 + LSP 2)의 상시 컨텍스트 비용은 스킬·에이전트 `description` 합계
약 7.6k tok 이다(LSP 서버 2종은 0 tok). `claude plugin details <name>` 실측 기준(1~12번은
2026-12-07, 13번은 2026-12-17). 14번 REA 는 플러그인이 아니라 MCP 서버 + 스킬이라 이 집계에서 뺀다.

  # 1) superpowers — anthropics 공식 마켓플레이스 (~706 tok)
  claude plugin marketplace add anthropics/claude-plugins-official
  claude plugin install superpowers@claude-plugins-official

  # 2) ponytail (~430 tok)
  claude plugin marketplace add DietrichGebert/ponytail
  claude plugin install ponytail@ponytail

  # 3) codex (OpenAI 공식) (~327 tok)
  claude plugin marketplace add openai/codex-plugin-cc
  claude plugin install codex@openai-codex

  # 4) ui-ux-pro-max (~709 tok)
  claude plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
  claude plugin install ui-ux-pro-max@ui-ux-pro-max-skill

  # 5) claude-dashboard — statusLine 담당 (하네스 harness-statusline.js 는 2026-08 제거) (~89 tok)
  claude plugin marketplace add uppinote20/claude-dashboard
  claude plugin install claude-dashboard@claude-dashboard

  # 6) easy-rdbms — 하네스에서 분리한 RDBMS 자산의 도착지 (~1,768 tok)
  #    bcb4bcb 에서 제거한 mysql-guideline·postgres-guideline·database-migrations·
  #    rdbms-data-modeler 가 여기로 갔다. RDBMS 작업을 하지 않는 기간에는 빼도 된다
  #    (상시 비용 2위 — 1위는 10번 emil).
  claude plugin marketplace add TeiNam/easy-rdbms
  claude plugin install easy-rdbms@easy-rdbms

  # 7) humanize-korean (im-not-ai) — 한글 AI 티 제거. 2026-09-25 하네스에서 이관 (~988 tok)
  #    하네스 사본(skills/humanize-korean + 에이전트 9종 + /humanize·/humanize-redo)이
  #    동기화 PR 을 거듭해도 상류보다 뒤처져서 공식 플러그인으로 넘겼다.
  #    커맨드: /humanize-korean:humanize · humanize-redo · humanize-scan
  #    상류에 없는 humanize-web-architect(lab)만 하네스에 남는다.
  claude plugin marketplace add epoko77-ai/im-not-ai
  claude plugin install humanize-korean@im-not-ai

  # 8) eli5 — 주제를 5살 눈높이 HTML 그림 설명으로 (/eli5 <topic>) (~40 tok)
  claude plugin marketplace add anthropics/claude-plugins-community
  claude plugin install eli5@claude-community

  # 9) rea-games — 게임 동작을 기록·명세(GAME.md)하고 다른 엔진으로 포팅해 프레임 단위로 대조 (~88 tok)
  #    2026-11-28 설치. 분석 층은 REA MCP 서버(`mcp__rea__*`)라 그쪽이 떠 있어야 쓸 수 있다.
  claude plugin marketplace add erkamyaman/rea-games
  claude plugin install rea-games@rea-games

  # 10) emil — Emil Kowalski 의 UI 폴리시·애니메이션·제스처 스킬 21종 (~2,388 tok)
  #     2026-12-07 설치. 상시 비용 1위(나머지 9종 합계의 절반가량). 모션·UI 폴리시의 SSOT —
  #     겹치던 하네스 motion-foundations·motion-patterns·make-interfaces-feel-better 는
  #     2026-12-17 제거했다.
  claude plugin marketplace add emilkowalski/skills
  claude plugin install emil@emilkowalski

  # 11) rust-analyzer-lsp — Rust LSP 서버 (0 tok, 스킬 없음)
  #     2026-08-14 에 쓰지 않아 걷었다가 2026-11-12 재설치.
  claude plugin install rust-analyzer-lsp@claude-plugins-official

  # 12) swift-lsp — Swift LSP 서버(SourceKit-LSP) (0 tok, 스킬 없음). 2026-12-07 설치.
  claude plugin install swift-lsp@claude-plugins-official

  # 13) aws-architecture-diagram — AWS 아키텍처를 draw.io XML 로 (검증된 아이콘 270+, 템플릿) (~60 tok)
  #     2026-12-17 설치. 상류(vidanov/aws-architecture-diagram-skill, MIT)는 README 에서
  #     `npx skills add` 를 안내하지만 `.claude-plugin/marketplace.json` 도 있어 플러그인으로 설치한다
  #     (복사 설치가 아니라 `claude plugin update` 로 갱신된다).
  #     하네스 `drawio-diagram` 스킬과 트리거("architecture diagram"·"draw.io diagram")가 겹친다.
  #     AWS 아이콘이 필요하면 이쪽, 일반 다이어그램과 정렬 검사 루프는 drawio-diagram 이다.
  claude plugin marketplace add vidanov/aws-architecture-diagram-skill
  claude plugin install aws-architecture-diagram@vidanov-skills

  # 14) REA (reverse-engineer-anything) — 바이너리·앱·웹 번들·펌웨어 역공학 MCP 서버 + 스킬
  #     Claude 플러그인이 아니다(상류 morluto/rea, npm `rea-agents`). setup 이 두 가지를 넣는다:
  #     MCP 서버 `rea` 를 ~/.claude.json 에 `npx -y rea-agents@<버전> mcp` 로 직접 등록(`mcp__rea__*`,
  #     하네스 MCP 프록시 밖)하고, 스킬을 ~/.claude/skills/reverse-engineer-anything 에 복사한다.
  #     9번 rea-games 의 분석 층이다. 2026-12-17 에 7.2.0 으로 올리고 핀했다.
  #     갱신은 `npx rea-agents@latest setup --client claude_code` 재실행, 확인은 `rea doctor`.
  #     setup 은 등록 명령을 npx 캐시 경로(~/.npm/_npx/<hash>/…)로 쓰므로, 끝나면
  #     `npx -y rea-agents@<버전> mcp` 로 되돌린다(캐시가 지워지면 깨진다).
  #     Ghidra 제공자: 7.2.0 은 Ghidra 12.2+ 를 요구한다. 공식 zip 에 macOS arm64 디컴파일러가
  #     없으므로 압축을 푼 뒤 `support/gradle/gradlew buildNatives`(JAVA_HOME=JDK 25)로 빌드하고,
  #     등록 env `GHIDRA_INSTALL_DIR` 를 새 경로로 바꾼다.
  npx rea-agents setup

# ── 플러그인이 아닌 외부 스킬 ──
#
#   archify — 아키텍처·워크플로·시퀀스 다이어그램을 standalone HTML 로 (2026-09-25 하네스에서 이관)
#     상류(tt-a1i/archify)는 .claude-plugin 이 없고 skills CLI 로 배포한다. 복사 설치라
#     ~/.claude/skills/archify 가 실제 디렉터리가 된다(하네스 심볼릭 아님).
#     npx -y skills add tt-a1i/archify --skill archify --agent claude-code --global --yes
#     갱신은 같은 명령을 다시 실행한다.
#
#   ego-browser — 브라우저 자동화 1순위(2026-12-17 결정, CLAUDE.md Orca Integration). ego 앱이
#     ~/.claude/skills/ego-browser 를 자기 설치 경로로 심볼릭 링크한다. 사용자의 로그인 세션을 쓰므로
#     상태를 바꾸는 조작은 실행 전에 확인한다. 갱신은 `ego-browser upgrade`.
#   rust-anything — `npm i -g rust-anything` 후 `rust-anything setup --agent claude` 가 MCP 와 함께 넣는다.
#   find-skills — vercel-labs/skills 의 skills CLI 가 넣는 스킬 탐색 도우미.

# ── 설치하지 않는 것 ──
#
# 하네스 스킬과 이중 노출 (하네스 쪽을 SSOT 로 유지):
#   frontend-design@claude-plugins-official   → 하네스 skills/frontend-design 과 동일 출처(anthropics/skills)
#   2026-07-26 제거. (humanize-korean@im-not-ai 는 이 목록에 있다가 2026-09-25 에 반대로
#   하네스 사본을 걷고 플러그인 쪽을 SSOT 로 삼았다 — 위 7번.)
#
# 워크로드와 무관 (2026-08-14 제거, 마켓플레이스 등록·캐시까지 정리):
#   motion-creative@motion-mcp     → 광고 크리에이티브 분석. 17스킬 395 tok.
#                                    2026-07-26 제거했다가 재설치돼 있던 것을 다시 걷어냈다.
#   scroll-world@scroll-world      → 스크롤 시네마틱 랜딩. 1스킬 4 tok.
#                                    랜딩페이지는 하네스 taste/redesign/soft/output-skill 이 담당.
#   rust-analyzer-lsp@claude-plugins-official → LSP 서버(스킬 0개라 컨텍스트 비용은 없었다).
#                                    Rust 작업에서 쓰지 않아 제거. 2026-11-12 재설치 — 위 11번.
#
# 2026-08-30 제거 (마켓플레이스 등록·캐시까지 정리):
#   obsidian@obsidian-skills       → 이전에는 유일하게 project scope 로 두던 것(홈 디렉터리 프로젝트
#                                    한정)인데, user·project 양쪽에 설치돼 있던 드리프트를 걷어내면서
#                                    플러그인 자체를 내렸다. Obsidian 작업은 MCP 서버 `obsidian` 이
#                                    담당하고 그쪽은 플러그인과 무관하게 그대로 살아 있다.
#   andrej-karpathy-skills@karpathy-skills → 스킬 1개(`karpathy-guidelines`)뿐인 플러그인.
#                                    "Think Before Coding / Simplicity First / Surgical Changes /
#                                    Goal-Driven Execution" 인데 ponytail(YAGNI·최단 해법 강제)과
#                                    역할이 겹친다. 2026-08-22 설치 후 줄곧 disabled 였다.
#
# 고아 마켓플레이스: 없다. skill-codex(skills-directory/skill-codex) 는 설치된 플러그인이 없던
# 등록만 남은 상태였고 obsidian-skills·karpathy-skills 와 함께 2026-08-30 정리했다.

# ── 점검 ──
#   claude plugin list                  설치 목록 + scope + enabled 여부
#   claude plugin details <name>        컴포넌트 인벤토리 + 예상 토큰 비용
#   claude plugin marketplace list      등록된 마켓플레이스 (고아 확인용)
#
# 세 층이 다 일치해야 정상이다 — 위 목록 / `~/.claude/plugins/marketplaces/` /
# `~/.claude/plugins/cache/`. uninstall 후에도 cache 디렉터리가 남는 경우가 있어 따로 본다.

# ── 트러블슈팅: 홈 경로 손상으로 전부 cache-miss (2026-08-30) ──
#
# 증상: `claude plugin list` 가 설치된 플러그인 전부를 이렇게 표시한다.
#   Status: ✘ failed to load
#   Error: Marketplace <name> failed to load: cache-miss
#
# 원인: 플러그인 메타데이터가 홈 경로를 잘린 사용자명으로 기록한 것. 존재하지 않는 디렉터리를
# 가리키므로 페이로드를 찾지 못하고 `~/.claude/plugins/cache/` 가 비어 있게 된다. 손상 지점 3곳:
#   ~/.claude/plugins/known_marketplaces.json   installLocation
#   ~/.claude/plugins/installed_plugins.json    installPath, projectPath
#   ~/.claude/settings.json                     statusLine.command (claude-dashboard 용)
#
# 복구: `marketplace update` 는 "corrupted installLocation … Run `claude plugin marketplace remove`
# and re-add it" 을 안내하지만, remove + re-add 는 설치 기록까지 날린다. 두 JSON 의 경로를 직접
# 고치는 편이 짧고 안전하다(백업 먼저).
#   cd ~/.claude/plugins
#   cp -p known_marketplaces.json known_marketplaces.json.bak
#   cp -p installed_plugins.json  installed_plugins.json.bak
#   sed -i '' 's|/Users/<잘린이름>/|/Users/<올바른이름>/|g; s|"/Users/<잘린이름>"|"/Users/<올바른이름>"|g' \
#     known_marketplaces.json installed_plugins.json
#   node -e 'for (const f of ["known_marketplaces.json","installed_plugins.json"]) JSON.parse(require("fs").readFileSync(f,"utf8"))'
#   claude plugin marketplace update      # 이름 없이 부르면 등록된 전부를 갱신한다
#
# statusLine 은 자동 복구되지 않는다 — 별도로 손대야 한다. claude-dashboard 의
# `hooks/ensure-statusline.mjs` 는 `statusLine.command` 가 **옛 pinned 형태**
# (`plugins/cache/claude-dashboard/claude-dashboard/<ver>/dist/index.js`) 일 때만 고쳐 쓴다.
# 이미 shim 형태(`plugins/data/claude-dashboard-claude-dashboard/statusline.mjs`) 면 경로가
# 깨져 있어도 "이미 마이그레이션됨"으로 보고 건너뛴다(`migrateStatusLine` → 'skipped').
# 그래서 `settings.json` 의 `statusLine.command` 경로는 손으로 고치고, shim 파일 자체는
# SessionStart 훅을 한 번 돌려 만든다.
#   D=~/.claude/plugins/cache/claude-dashboard/claude-dashboard/<ver>
#   CLAUDE_PLUGIN_ROOT="$D" \
#   CLAUDE_PLUGIN_DATA="$HOME/.claude/plugins/data/claude-dashboard-claude-dashboard" \
#     node "$D/hooks/ensure-statusline.mjs"
#
# 복구 후에는 **새 세션이 필요하다.** 스킬·커맨드·statusLine 은 세션 시작 시점에 로드되므로,
# 깨진 상태로 시작한 세션에는 붙지 않는다.
#
# 곁다리로 나온 것: 같은 손상이 `settings.json` 의 `env.NODE_EXTRA_CA_CERTS` 에도 있었다.
# 죽은 경로를 가리키면 `claude` 호출마다 "Ignoring extra certs … load failed" 경고가 찍힌다.
# 플러그인과 무관한 설정이므로 함께 고치지 말고 따로 판단할 것.
