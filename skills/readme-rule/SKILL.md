---
name: readme-rule
description: "README.md 를 새로 쓰거나 고칠 때(생성·업데이트·개편·배지·오픈소스 준비) GitHub 트렌딩 상위 레포 방식으로 쓴다 — 영어 기본에 한국어·일본어판, 가운데 정렬 헤더(로고·이름·태그라인·상태 배지·핵심 기술 배지·링크 줄), 움직이는 데모 GIF, 이점 중심 기능 소개, 전체 흐름도 한 장, 복붙되는 Quick Start. 기술 배지는 핵심만 최대 5개 넣고, 후원 배지는 git remote owner 가 teinam 일 때만 붙인다."
origin: harness
workloads: [core]
---

# README Rule — GitHub 트렌딩 방식

처음 온 사람이 첫 화면에서 "무엇인지 → 나에게 뭐가 좋은지 → 어떻게 생겼는지"를 보고, 한 번 스크롤해서
설치까지 가게 쓴다. README 는 내부 구조 설명서가 아니라 첫 방문자용 소개 페이지다.

근거는 2026-12-26 GitHub 트렌딩(일·주·월간) 45개 레포의 README 실측이다. 첫 절 앞의 헤더 기준으로
이미지 80%, 가운데 정렬 73%, 배지 60%(중앙값 3개), 링크 줄 44%, 다른 언어 링크 31%.
기술 배지는 13%(대부분 언어 버전 하나)라 많이 나열하지 않고 핵심만 둔다. 문서 전체로는 표 77%, 접기(`<details>`) 35%, 목차 절 4%.

## 새로 쓸 때와 고칠 때

| 상황 | 범위 |
|---|---|
| README 가 없음, 또는 개편·"트렌딩 스타일로" 요청 | 아래 구성 전체를 적용한다. 기존 본문의 사실은 옮기거나 `docs/` 로 빼고, 버리는 내용은 사용자에게 알린다 |
| 기능·설치법·버전만 바뀐 업데이트 | 바뀐 사실만 고친다. 레이아웃은 건드리지 않고, 개편이 필요해 보이면 제안만 한다 |

쓰기 전에 매니페스트(`package.json`·`pyproject.toml`·`Cargo.toml` 등), 진입점 코드, `LICENSE`, CI 설정,
이미지 폴더(`docs/`·`assets/`·`.github/`), `git remote -v` 를 읽는다.

## 구성

1. **헤더** (가운데 정렬): 로고 → 이름 → 태그라인 → 상태 배지 → 기술 배지 → 링크 줄 → 언어 줄
2. **히어로**: 움직이는 데모(GIF) 하나, 없으면 스크린샷
3. **소개 문단**: 2~3문장
4. **기능**: 이점 중심 4~7개
5. **Quick Start**: 설치와 첫 실행
6. **흐름도**: 사용자가 겪는 전체 흐름 한 장
7. **사용 예 → 설정·문서 링크 → 기여 → 라이선스**: 필요한 것만

기능과 Quick Start 는 순서를 바꿔도 되지만 **설치는 앞의 세 절 안에** 둔다. 해당 없는 항목은 빈칸이나
"준비 중"으로 남기지 말고 뺀다.

한국어판(`README.ko.md`)의 예:

````markdown
<div align="center">

<img src="docs/assets/logo.png" alt="Stockline 로고" width="96">

# Stockline

**재고가 바닥나기 전에 알려 주는 셀프호스팅 주문 서버**

[![CI](https://github.com/example/stockline/actions/workflows/ci.yml/badge.svg)](https://github.com/example/stockline/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/example/stockline)](https://github.com/example/stockline/releases)
[![License](https://img.shields.io/github/license/example/stockline)](LICENSE)

![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)

[Quick Start](#quick-start) · [문서](docs/) · [기여](CONTRIBUTING.md)

[English](README.md) · **한국어** · [日本語](README.ja.md)

<img src="docs/assets/demo.gif" alt="주문이 들어와 재고가 임계값 아래로 내려가고 Slack 알림이 오는 과정" width="800">

</div>

Stockline 은 주문이 들어올 때마다 재고를 차감하고, 부족해지기 전에 Slack 으로 알린다.
스프레드시트로 재고를 맞추는 작은 쇼핑몰을 위해 만들었다.

## 무엇이 좋은가

- **품절 전에 안다.** 품목마다 임계값을 두고 그 아래로 내려가면 바로 알린다.
- **데이터가 밖으로 나가지 않는다.** 내 서버의 Postgres 에만 저장한다.

## Quick Start

Docker 가 필요하다.

```bash
git clone https://github.com/example/stockline.git
cd stockline
cp .env.example .env
docker compose up -d
```

http://localhost:8000 을 열면 대시보드가 나온다.
````

`<div align="center">` 안에 마크다운을 쓰려면 태그 다음에 빈 줄이 있어야 한다.

## 헤더

- **로고**: 레포에 있을 때만. 없으면 이름부터 시작한다.
- **태그라인**: 한 줄(영어 15단어, 한국어 40자 안팎). 구현 방식이 아니라 쓰는 사람이 얻는 것을 쓴다.
  - 좋음: `A secure Python sandbox, written in Rust, for code written by AI.`
  - 나쁨: `강력하고 유연한 차세대 개발 도구` (무엇인지 모름), `FastAPI + Redis 기반 백엔드` (스택만 있음)
- **링크 줄**: `·` 로 구분한 3~6개. 웹사이트·문서·데모·Discord 중 실제로 있는 것과 문서 안 앵커.
  이 줄이 목차를 대신하므로 목차 절은 따로 만들지 않는다.
- **언어 줄**: `**English** · [한국어](README.ko.md) · [日本語](README.ja.md)`. 현재 언어는 굵게, 나머지는 링크. 아래 "언어" 절을 따른다.

### 상태 배지

최대 5개, 한 가지 스타일로. 근거 있는 것이 적으면 적은 대로 둔다. 배지는 "살아 있는가, 써도 되는가"에 답하는 것만 쓰고 누르면 근거로 이동하게 한다.

| 배지 | 조건 |
|---|---|
| CI | 워크플로가 실제로 있음 |
| 릴리스 또는 패키지 버전(npm·PyPI·crates.io) | 실제로 배포됨 |
| 라이선스 | `LICENSE` 가 있음 |
| 다운로드·스타 | 공개 레포이고 내세울 만한 수치일 때 |
| 플랫폼 | 설치 가능 여부를 가를 때(예: Apple Silicon 전용) |
| Discord 등 커뮤니티 | 실제 채널이 있음 |

- 값은 동적 배지로 받는다. 테스트 수·버전을 손으로 적은 정적 배지는 곧 틀린다.
- `img.shields.io/github/*` 는 공개 GitHub 레포에서만 동작한다. 비공개·Gitea 레포는 CI 배지처럼 그 서버가
  주는 것과 정적 라이선스 배지만 쓴다.

### 기술 배지

상태 배지 다음 줄에 **핵심만 최대 5개**. 이 프로젝트를 한 줄로 설명할 때 이름이 나올 기술만 고른다.

- 고르는 순서: 언어(버전) → 핵심 프레임워크 → DB → 배포에 꼭 필요한 인프라. 작은 CLI 는 언어 하나로 충분하다.
- **넣지 않는다**: 린터·포매터·테스트 도구·번들러, 부수적인 라이브러리, CI(상태 배지에 이미 있다).
- 매니페스트·`docker-compose.yml` 에서 확인되는 것만 넣는다. 버전은 `major.minor` 까지 쓰고, 근거가 없으면 생략한다.
- 공식 색상과 `logo=` 를 쓰고, 상태 배지와 같은 스타일로 맞춘다.

## 언어

**`README.md` 는 영어로 쓰고, `README.ko.md`(한국어)와 `README.ja.md`(일본어)를 함께 둔다.**

- 영어판이 기준이다. 사실·명령·링크·배지·절 순서는 세 파일이 같아야 하고, 고칠 때는 **같은 PR 에서 셋 다** 고친다.
- 직역하지 않고 각 언어에서 자연스럽게 쓴다. 명령어, 코드, 제품명은 번역하지 않고 코드 주석은 번역한다.
- 글자가 든 그림은 언어별로 만든다(`workflow.en.svg`·`workflow.ko.svg`·`workflow.ja.svg`). 화면 녹화는 하나를 같이 쓰고 대체 텍스트만 번역한다.
- 링크한 문서나 앱 화면이 한 언어로만 돼 있으면 다른 언어판에 그 사실을 적는다.
- 기존 README 가 한국어면 `README.ko.md` 로 옮긴 뒤 영어판을 새로 쓴다.
- 비공개·사내 레포는 팀이 쓰는 언어 하나로 충분하다. 사용자가 언어를 지정하면 그대로 따른다.

## 후원 배지 — 개인 레포에서만

Buy Me A Coffee 배지는 **레포 owner 가 본인 계정(`teinam`)일 때만** 붙인다.
모든 README 에 자동으로 넣으면 클라이언트·회사·외부 오픈소스 레포까지 개인 링크가 새어 나가기 때문이다.

```bash
git remote get-url origin   # github.com/teinam/<repo> 또는 github.com:teinam/<repo> 이면 개인 레포
```

owner 비교는 **대소문자를 무시한다** — GitHub 계정명은 대소문자를 구분하지 않고, 실제 remote 는 `TeiNam/...` 으로 찍힌다.

| 판정 | 처리 |
|------|------|
| origin owner 가 `teinam` | 기술 배지 줄 아래에 후원 배지를 붙인다 |
| owner 가 다르거나(조직·회사 레포) remote 가 없음 | 넣지 않는다. 이미 있으면 그대로 두고, 빼야 할 것 같으면 사용자에게 알린다 |
| 사용자가 명시적으로 넣으라고/빼라고 함 | 그 지시를 따른다 |

```markdown
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/teinam)
```

## 히어로

**움직이는 데모를 먼저 고려한다.** 실측 레포의 42%가 GIF·애니메이션 WebP·SVG 를 쓰고, 대부분 문서 상단에 둔다.

| 프로젝트 | 히어로 |
|---|---|
| 웹 앱 | 핵심 동작 하나를 끝까지 보여 주는 GIF. `ui-demo` 스킬로 녹화해 아래 명령으로 변환 |
| 데스크톱 앱 | 실제 앱 창에서 핵심 동작을 실행하는 GIF. 아래 "데스크톱 앱 녹화" |
| CLI·TUI | 명령 입력부터 결과까지의 터미널 GIF. `vhs` 테이프로 녹화하고 `.tape` 파일도 커밋해 다시 만들 수 있게 한다 |
| 화면 없는 라이브러리 | 짧은 코드와 실제로 실행해 얻은 출력. GIF 를 억지로 만들지 않는다 |

- **기존 파일을 먼저 찾는다.** 없으면 앱을 실행할 수 있을 때 녹화를 제안하고, 승인받으면 만들어 `docs/assets/` 에 둔다.
  만들지 못하면 스크린샷으로, 그것도 없으면 히어로를 뺀다. 없는 파일 경로나 자리표시자는 넣지 않는다.
- **한 GIF 에 동작 하나, 5~15초, 반복 재생.** 첫 프레임만 봐도 무엇인지 알 수 있게 하고, 로딩·대기 구간은 자른다.
- 폭 800px 안팎, 10~15fps, 5MB 이하를 목표로 한다. 넘으면 길이 → fps → 폭 순으로 줄인다.
- 기능이 여럿이면 히어로는 하나만 두고, 나머지 GIF 는 해당 기능 설명 옆에 둔다.
- 녹화에는 가짜 데이터를 쓴다. 커밋 전에 토큰·이메일·홈 경로·사내 주소가 보이지 않는지 프레임을 확인한다.
- 대체 텍스트에는 화면에서 일어나는 일을 적는다. 움직임을 못 봐도 README 를 이해할 수 있어야 한다.
- 밝은·어두운 이미지가 둘 다 있으면 `<picture>` 와 `media="(prefers-color-scheme: dark)"` 로 나눈다.
- PyPI 는 상대 경로 이미지를 보여 주지 못한다. PyPI 에 올리는 패키지는 절대 URL 을 쓴다.

```bash
# 녹화 영상(WebM·MP4·MOV) → GIF
ffmpeg -i demo.webm -vf "fps=12,scale='min(800,iw)':-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" -loop 0 docs/assets/demo.gif
```

### 데스크톱 앱 녹화 (macOS)

macOS 기본 앱으로 확인한 방법이다. Electron 등에서 버튼이 잡히지 않으면 Playwright 의 Electron 실행으로 조작한다. `orca computer` 로 앱을 조작하면서 `screencapture` 로 **그 창만** 찍는다.

1. **녹화 전에 사용자에게 어떤 앱을 몇 초 찍는지 알리고 허락받는다.** 터미널에 화면 기록 권한, Orca 에 손쉬운 사용 권한이 필요하다.
2. 가짜 데이터를 넣은 상태로 앱을 띄우고 창 ID 와 버튼 번호를 얻는다.
3. 녹화를 시작하고 동작을 실행한다. 두 명령은 한 번의 Bash 호출에서 함께 돌린다.

```bash
APP=com.example.app
orca computer launch-app "$APP"                                  # 배경에서 실행
orca computer list-windows --app "$APP" --json                   # windows[].id
orca computer get-app-state --app "$APP" --no-screenshot         # 버튼 번호

WID=1234
( sleep 1; for i in 11 14 12; do orca computer click --app "$APP" --window-id "$WID" --element-index "$i" --no-screenshot; sleep 0.4; done ) &
screencapture -x -v -V 8 -l"$WID" demo.mov; wait                 # 8초 동안 이 창만 녹화
```

- `-l<창 ID>` 를 빼면 화면 전체가 찍혀 알림과 다른 창이 새어 나간다. 전체 화면·영역 녹화는 쓰지 않는다.
- 번호는 화면이 바뀌면 달라진다. 화면이 바뀌는 동작이면 단계마다 `get-app-state` 로 다시 확인한다.
- 이미 실행 중이던 앱은 사용자의 데이터가 보일 수 있으니 찍기 전에 묻고, 끝나면 직접 띄운 앱만 닫는다.
- GIF 로 바꾼 뒤 프레임을 뽑아 동작이 보이는지, 개인정보가 없는지 확인한다.

## 소개와 기능

- 소개 문단은 "무엇을 하는가, 누구의 어떤 불편을 없애는가"만 쓴다. 만든 계기와 이력은 아래로 내린다.
- 기능은 `**굵은 이점.** 한 문장 설명` 형태로 쓴다. "Redis 캐시 사용"이 아니라
  "**두 번째 조회부터 즉시.** 결과를 Redis 에 캐시한다."
- 화면이 여러 개면 두 칸 표(설명 | 이미지)로 보여 준다. 대안과의 비교는 표로 쓰고, 불리한 항목도 적는다.
- 수치는 근거가 있을 때만 쓰고 측정 조건이나 벤치마크 링크를 붙인다. 형용사 과장("blazing fast", "혁신적인")은 쓰지 않는다.
- 섹션 제목마다 이모지를 붙이지 않는다.

## 흐름도 한 장

처음 온 사람이 "이걸 쓰면 일이 어떻게 흘러가는가"를 그림 하나로 이해하게 한다. **소프트웨어 설계도가 아니다.**
클래스·모듈·폴더 구조가 아니라 업무 흐름이나 앱의 전체 로직을 사용자 관점에서 그린다.

| 보여 줄 것 | 도구 |
|---|---|
| 업무 흐름, 앱의 전체 로직 (기본) | `archify` 스킬의 `workflow` |
| AWS 서비스를 거쳐 요청·데이터가 흐르는 과정 | `aws-architecture-diagram` 스킬(공식 AWS 아이콘). 서브넷·보안 그룹은 빼고 흐름만 |
| 위 도구가 설치돼 있지 않음 | README 안의 Mermaid `flowchart` |

- **5~9단계만.** 시작(누가 무엇을 요청) → 처리 → 분기 → 결과 순서로 두고, 사람이 결정하는 지점과 되돌아가는 길을 표시한다.
- 단계 이름은 독자의 말로 쓴다. `OrderService.reserve()` 가 아니라 "재고 확보".
- 코드·문서에서 확인한 흐름만 그린다. 계획 중인 기능은 넣지 않는다.
- `docs/assets/` 에 SVG 와 원본(archify JSON·`.drawio`)을 함께 커밋해 다시 그릴 수 있게 한다.
- archify 는 완성한 HTML 을 `export-svg.mjs <html> <svg> auto` 로 내보낸다. SVG 하나가 라이트·다크를 모두 지원한다.
- 실제 README 폭(560~800px)으로 렌더해 작은 글씨와 화살표가 읽히는지 본다. 안 읽히면 단계를 줄인다.
- 대체 텍스트에 흐름을 문장으로 풀어 쓰고, 그림 아래에는 놓치기 쉬운 조건만 한두 문장 적는다.
- 기능이 하나뿐인 라이브러리·단순 CLI 는 생략한다. 흐름이 바뀌면 그림도 같은 PR 에서 고친다.

## Quick Start

- **가장 짧은 경로 하나를 먼저** 보여 준다. 배포된 패키지면 설치 명령 한 줄, 아니면 클론 → 설치 → 실행 3~5줄.
- 플랫폼·에이전트별 설치가 여럿이면 권장 경로만 펼치고 나머지는 `<details>` 나 표로 접는다.
- 위에서부터 그대로 붙여 넣으면 돌아가야 한다.
  - 명령은 프로젝트 파일에 있는 것만 쓴다. 배포되지 않은 패키지의 `npm i`·`pip install` 을 지어내지 않는다.
  - 셸 프롬프트(`$ `)를 붙이지 않고, 출력은 별도 블록에 둔다.
  - 전제 도구와 버전은 블록 위에 한 줄로 적는다(`engines`·`requires-python`·`rust-version` 에서 읽는다).
  - 비밀값은 `.env.example` 복사 단계로 처리하고 값은 쓰지 않는다.
- 끝에 **성공하면 무엇이 보이는지** 한 줄을 적는다.
- 가능하면 실제로 실행해 확인한다. 못 했으면 사용자에게 말한다.

## 본문 아래쪽

- 길어지는 설정·API·아키텍처는 `docs/` 로 빼고 링크한다. 파일 트리와 내부 디렉터리 설명은 기여 문서로 보낸다.
- 꼭 봐야 할 주의는 `> [!WARNING]` 같은 GitHub alert 로 쓰되 한두 개까지만.
- 기여·라이선스는 한두 줄과 링크로 끝낸다. `LICENSE` 가 없으면 라이선스를 추정해 쓰지 않는다.
- Star History 차트는 공개 GitHub 레포이고 사용자가 원할 때만 넣는다.

## 지어내지 않는다

트렌딩 README 의 **형식**만 가져온다. 스타 수, 사용 기업, 추천사, 트렌딩 순위, 벤치마크는 확인된 사실이 있을 때만 쓴다.

마무리 확인:

- [ ] 이미지·상대 링크·앵커가 모두 실제로 있다
- [ ] 영어·한국어·일본어판의 사실과 명령이 같고 언어 줄이 서로 연결된다(비공개 레포 제외)
- [ ] 배지마다 근거(워크플로·릴리스·LICENSE·매니페스트)가 있고, 상태·기술 배지가 각각 5개 이하다
- [ ] 설치가 앞의 세 절 안에 있고, 명령이 프로젝트 파일과 일치한다
- [ ] 흐름도가 실제 동작과 일치하고 README 폭에서 읽힌다
- [ ] 첫 화면만 읽고 무엇인지, 누가 쓰는지 말할 수 있다
- [ ] 후원 배지는 owner 가 `teinam` 일 때만 있다
