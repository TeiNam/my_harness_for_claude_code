<div align="center">

# my_harness_for_claude_code

**필요한 스킬만 골라 까는 한국어 Claude Code 하네스**

[![License](https://img.shields.io/github/license/TeiNam/my_harness_for_claude_code)](LICENSE)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

![Claude Code](https://img.shields.io/badge/Claude%20Code-D97757?logo=claude&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-5FA04E?logo=nodedotjs&logoColor=white)

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-FFDD00?logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/teinam)

[Quick Start](#quick-start) · [들어 있는 것](#들어-있는-것) · [커맨드](#자주-쓰는-커맨드) · [모델 라우팅](#모델-라우팅) · [문서](#문서)

[English](README.md) · **한국어** · [日本語](README.ja.md)

<img src="docs/assets/demo.gif" alt="install.sh 메뉴에서 개발과 데이터 워크로드를 고르면 자산이 링크로 설치되고, check-drift 가 불일치 0건을 확인하는 터미널 화면" width="800">

</div>

Claude Code 에 붙이는 에이전트, 스킬, 슬래시 커맨드, 훅, 규칙 모음이다. 메뉴에서 하는 일을 고르면
그 일에 필요한 것만 `~/.claude/` 에 링크로 설치한다. Python·Rust·TypeScript 개발, AWS·Bedrock,
데이터, 글쓰기를 오가는 개인 작업에 맞춰 다듬고 있다.

에이전트를 워크트리별로 나란히 돌리는 [Orca](https://github.com/stablyai/orca) 와 로그인된 브라우저를 함께 쓰는 [ego-browser](https://github.com/citrolabs/ego-lite) 에 최적화되어 있다. 둘 다 없어도 동작한다.

## 무엇이 좋은가

- **고른 것만 깔린다.** MongoDB 만 고르면 DynamoDB 가이드는 따라오지 않는다.
- **고치면 바로 적용된다.** 복사가 아니라 심볼릭 링크라서 저장소에서 수정한 내용이 곧 설치본이다.
- **위험한 git 명령만 막는다.** 훅은 두 개뿐이다. 커밋·푸시 검사 우회를 막고, `main` 푸시는 먼저 묻는다.
- **리뷰를 두 모델이 따로 한다.** `/cross-review` 가 같은 변경을 Claude 와 Codex 에 각각 읽히고 결과를 대조한다.
- **비싼 모델은 필요한 곳에만 쓴다.** 에이전트마다 작업에 맞는 모델 티어가 정해져 있다.
- **설정은 보존된다.** 훅을 병합할 때 다른 도구의 훅은 그대로 두고 `settings.json` 백업을 남긴다.

## Quick Start

Node.js 22 이상과 [Claude Code](https://code.claude.com/docs) 가 필요하다. `~/.claude` 폴더가 이미 있어야 한다.

```bash
git clone https://github.com/TeiNam/my_harness_for_claude_code.git
cd my_harness_for_claude_code
./install.sh
```

메뉴에서 `space` 로 고르고 `enter` 로 넘어간다. 끝나면 설치 결과를 확인한다.

```bash
npm run check-drift
```

`No drift` 가 나오면 성공이다. 새 Claude Code 세션부터 스킬과 커맨드가 보인다.

나중에 새 버전으로 올릴 때는 아래 명령만 실행한다. 레포를 내려받고, 처음 고른 워크로드 그대로 메뉴 없이 갱신한다(macOS·Linux).

```bash
npm run update
```

> [!NOTE]
> 링크 설치라서 클론한 폴더를 옮기거나 지우면 설치도 깨진다. 먼저 `./install.sh --uninstall` 로 제거한다.

<details>
<summary><b>메뉴 없이 설치 · Windows · 제거</b></summary>

```bash
./install.sh --dry-run --all             # 바꾸지 않고 미리 보기
./install.sh --dev=frontend,python       # 프론트엔드 + Python 백엔드
./install.sh --cloud=infra --ai=llm      # AWS 인프라 + LLM
./install.sh --all --with-hooks          # 전체 + 훅
./install.sh --uninstall                 # 제거
```

Windows 는 개발자 모드나 관리자 권한이 필요하다.

```powershell
.\install.ps1
```

전체 플래그와 환경 변수는 [docs/install-menu.md](docs/install-menu.md) 에 있다.

</details>

## 들어 있는 것

| 종류 | 수 | 내용 |
|---|---:|---|
| [스킬](docs/harness-assets.md) | 62 | FastAPI, Rust, React·Vite, Obsidian 플러그인, AWS·Bedrock, DuckDB·MongoDB, 기술 문서, 발표 자료, LinkedIn 콘텐츠 |
| [커맨드](docs/COMMAND-REGISTRY.json) | 24 | 계획, 리뷰, 빌드 수정, 세션 저장, 교훈 기록 |
| [에이전트](docs/harness-assets.md) | 10 | 코드 리뷰 2, 조사 3, 기술 문서 5 |
| [규칙](docs/rules-reference/README.md) | 8 | 항상 읽는 공통 4개, 해당 언어 파일을 다룰 때만 읽는 4개 |
| [훅](hooks/README.md) | 2 | git 검사, 서브에이전트 지침 |
| [MCP](mcp-configs/README.md) | 5 | 웹 검색 2종, AWS 문서, Obsidian, Terraform. Docker 프록시 하나로 묶어 실행 (선택) |

## 이렇게 일한다

<p align="center">
  <img src="docs/assets/workflow.ko.svg" alt="작업을 요청하면 Claude Code 가 계획을 세우고, 내가 승인하면 구현한다. Claude 와 Codex 가 따로 리뷰해 지적이 있으면 구현으로 돌아가고, 통과하면 git 검사를 거쳐 PR 과 머지로 이어진 뒤 교훈을 저장한다" width="640">
</p>

계획은 내가 승인해야 구현으로 넘어가고, 리뷰 지적은 고친 뒤 다시 검토한다. git 검사는 훅을 함께 설치했을 때 동작한다.

## 자주 쓰는 커맨드

| 하고 싶은 일 | 커맨드 |
|---|---|
| 작업 시작 | `/plan`, `/feature-dev` |
| 코드 리뷰 | `/cross-review` (PR 번호도 받는다) |
| 빌드·테스트 | `/build-fix`, `/rust-test`, `/test-coverage` |
| 정리·점검 | `/refactor-clean`, `/security-scan`, `/quality-gate` |
| 배운 것 남기기 | `/lessons`, `/learn`, `/skill-create` |
| 세션 이어가기 | `/save-session`, `/resume-session`, `/checkpoint` |

`/cross-review` 의 Codex 쪽은 [codex 플러그인](docs/plugin.md)을 따로 설치해야 한다.

## 모델 라우팅

모든 일을 Opus 로 돌리고 effort 만 바꾼다. 단순 작업은 `high`, 나머지는 `xhigh` 다.

| 맡기는 일 | 모델 | effort |
|---|---|---|
| 코딩, 설계, 원인 진단, 글쓰기 | Opus 5.6 | `xhigh` |
| 코드 리뷰 | Opus 5.6 + Codex | `xhigh` |
| 검색, 문서 조회, 기계적 편집 | Opus 5.6 | `high` |
| Opus 가 못 푼 문제, 여러 에이전트 지휘 | Fable 5.2 | `high` |

전체 기준은 [model-routing.md](docs/rules-reference/model-routing.md) 에 있다.

## 문서

- [설치 메뉴·플래그·환경 변수](docs/install-menu.md)
- [스킬·에이전트 카탈로그와 Bedrock 작업 흐름](docs/harness-assets.md)
- [같이 쓰는 플러그인](docs/plugin.md)
- [MCP 프록시와 API 키](mcp-configs/README.md)
- [훅 정책](docs/hooks-policy.md) · [보안 메모](SECURITY.md)

## 기여

개인용 하네스라 구성이 자주 바뀐다. 포크해서 필요한 부분만 가져다 쓰는 것을 권한다.
테스트와 코드 스타일은 [CONTRIBUTING.md](CONTRIBUTING.md) 에 있다.

## 라이선스

[MIT](LICENSE). 외부에서 가져온 스킬은 각 폴더의 라이선스를 따른다.
