# MCP 설정 (proxy-first)

`proxy/` 가 mcp-proxy compose 스택을 들고 있고, `mcp-servers.json` 카탈로그가 SSOT 다 —
각 서버에 `route: proxy|local` 과 `workloads: [...]` 를 표시한다.

설치 시 `scripts/install/build-mcp-config.js` 가 선택 워크로드와 매칭되는 `route=proxy`
서버만 골라 `proxy/config.json` 을 빌드한다. `terraform` 을 선택하면 compose 의
`terraform-mcp` profile 을 동반 기동한다.

---

## 함정: `--with-mcp` 는 config.json 을 워크로드 전체 기준으로 덮어쓴다

AWS 세분 워크로드(`cloud`·`ai`·`devops`·`finops`·`aws-rds`·`data-analysis`·`integration`)를
다 켜면 **65개**가 된다. 2026-08-14 실측 사고:

- 디스크 9Gi 소비
- 프록시 메모리 3.0GiB (VM 4GiB 의 80%)
- MCP 도구 목록으로 컨텍스트 잠식

그래서 **커밋된 `proxy/config.json`(5개)이 실사용 SSOT** 다:

```
exa · brave-search · aws-documentation · obsidian · terraform
```

빌더는 `RECOMMENDED_MAX` 초과 시 stderr 로 경고한다 — 설치 출력을 잘라 읽다가 그 경고를
놓치면 위 사고가 재현된다.

## 그래서 이렇게 쓴다

```bash
# MCP 만 다시 띄울 때: --with-mcp 를 쓰지 않는다
cd mcp-configs/proxy && docker compose --profile terraform up -d

# 서버 목록을 바꿀 때만 명시 빌드
node scripts/install/build-mcp-config.js --servers=a,b,c
```

## 재구축 시 걸리는 것 (2026-08-30 실측)

컨테이너·이미지가 0인 상태에서 다시 띄우며 밟은 순서다.

1. **`docker compose` 가 없다고 나온다** — Homebrew 의 `docker-compose` formula 는 플러그인
   바이너리를 `$(brew --prefix)/lib/docker/cli-plugins/` 에만 두고 `~/.docker/cli-plugins/` 로
   링크하지 않는다. `docker-compose`(하이픈)만 되고 `docker compose`(v2)는 "unknown command"다.
   ```bash
   mkdir -p ~/.docker/cli-plugins
   ln -sfn /opt/homebrew/lib/docker/cli-plugins/docker-compose ~/.docker/cli-plugins/docker-compose
   ```
2. **`mcpProxy.version is required` 로 부팅 루프** — 이미지가 `:latest` 라서 상류 스키마가
   v1 → v2 로 올라가면 기존 config 가 거부된다. `config.json` 과 빌더(`build-mcp-config.js`)
   양쪽에 `mcpProxy.version` 을 넣었다. **스키마가 또 바뀔 수 있다는 뜻이므로**, 재구축이
   실패하면 먼저 `docker logs harness-mcp-proxy` 를 보고 상류
   `docs/CONFIGURATION.md` 와 대조한다.
   그래서 2026-12-23 부터 compose 이미지는 **버전을 고정**한다(`mcp-proxy:v1.8.0`·
   `terraform-mcp-server:1.4.1`). 올릴 때는 상류 릴리스·CHANGELOG 의 BREAKING 항목을 먼저 본다.
3. **키가 필요한 2개는 따로** — 5개 중 `obsidian`(`OBSIDIAN_API_KEY`)과 `brave-search`(`BRAVE_SEARCH_API_KEY`)만
   키를 요구하고, 비어 있으면 그것만 실패하고 나머지는 정상 연결된다. brave-search 는 2026-12-23 에 뺐다가
   12-25 에 되돌렸다 — exa 하나만 두면 그것이 끊길 때 `deep-research` 가 검색을 못 한다. 2026-12-23 에
   github(커밋·푸시는 git 자격증명, PR·이슈는 `gh` CLI 자체 인증으로 충분),
   context7(문서 조회는 내장 WebFetch·레지스트리 조회로 충분 — `documentation-lookup` 스킬·`docs-lookup` 에이전트가 이 경로로 바뀜)을, 같은 날 time·fetch(시간은 시스템 프롬프트·`date`, URL 읽기는 내장 WebFetch 와 중복)를 제거했다.
   rea·rust-anything 은 stdio 전용이고 호스트 바이너리·프로젝트 경로·툴체인이 필요해 프록시에 넣지 않는다(로컬 등록).
   `.env` 위치는 **compose 와 같은 디렉터리**(`mcp-configs/proxy/.env`, `.gitignore` 대상)다.
   `.env` 가 없으면 compose 는 **실행한 셸의 환경변수**를 쓴다 — 키를 로그인 셸에서만 채우는 구성이면
   (`~/.zshrc` 가 키체인에서 export 등) 컨테이너 재생성도 **그 셸에서** 해야 한다. 키가 없는 셸
   (에이전트 샌드박스·비대화형 셸)에서 `up --force-recreate` 하면 obsidian 이
   빈 키로 뜬다. 확인은 `docker exec harness-mcp-proxy sh -c 'echo ${#OBSIDIAN_API_KEY}'` (길이만).
4. **포트는 이 컴퓨터에만 연다**(`127.0.0.1:9090:9090`) — 프록시에는 인증이 없다. 2026-12-25 까지
   `9090:9090` 이라 같은 네트워크의 누구나 Obsidian 저장소를 읽고 쓸 수 있었다(LAN 주소로 접속해 200 을
   받아 확인). 다른 기기에서 써야 하면 포트를 열지 말고 SSH 터널을 쓴다.
5. **`playwright` 는 Orca 안에서 등록하지 않는다** — 브라우저 조작은 `ego-browser` 스킬이 1순위이고(2026-12-17), 그다음 Orca 임베디드 브라우저가 같은 일을 한다:
   `orca tab create/switch/close` · `goto` · `snapshot`(element ref `@e1`) · `click`/`fill`/`type` ·
   `eval` · `screenshot` · `wait`, 게다가 **세션 프로필**로 로그인 상태를 유지한다(헤드리스
   Chromium 에는 없는 이점). E2E *테스트*는 MCP 가 아니라 러너(`npx playwright test`) 몫이라
   이 결정과 무관하다. 하네스 자산 중 playwright MCP 를 참조하는 것은 **0개**다.

   **폴백으로는 남긴다** — Orca 브라우저가 실패하면(Orca 미실행·임베디드가 막히는 사이트·녹화)
   Playwright 로 넘어간다. 다만 상시 등록하지 않고 `npx playwright` 스크립트로 시작한다.
   폴백이 잦아지면 그때 호스트 stdio 로 등록한다(프록시 대상 아님 — 컨테이너에 브라우저가
   없다): `claude mcp add -s user playwright -- npx -y @playwright/mcp --headless --browser chromium`.
   **`--browser chromium` 을 빼면 도구 호출이 실패한다** — 기본값이 채널 `chrome`(실제
   Google Chrome.app)이라서 `Chromium distribution 'chrome' is not found` 가 난다. 서버는
   정상 연결되므로(`/mcp` 는 초록) 첫 `browser_*` 호출에서야 드러난다. 번들 브라우저는
   `npx playwright install chromium` 로 한 번 받는다(~95MB → `~/Library/Caches/ms-playwright`).
6. **기동 순서 경쟁 — terraform 라우트 404** — 두 컨테이너가 동시에 뜨면 프록시가 아직 준비 안 된
   terraform-mcp 를 한 번 놓치고 다시 마운트하지 않았다(v0.x). `mcpProxy.options.autoReconnect: true`
   (v1.1+)가 기동 재시도와 세션을 잃은 streamable-http 백엔드(github)의 재연결을 맡는다.
