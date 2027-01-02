---
description: 코드 리뷰의 기본 경로("리뷰해줘"·"2way 리뷰"·"크로스 리뷰") — 현재 diff(또는 PR)를 code-reviewer(Claude Opus)와 OpenAI Codex 가 따로 읽고, 두 결과를 대조·검증한다
argument-hint: [pr-number | pr-url | blank for local diff]
workloads: [core]
---

# Cross-Model Code Review (2-way)

같은 diff를 **두 모델 패밀리**가 서로 모르게 리뷰한다 — `code-reviewer` 에이전트(Claude
Opus)와 **OpenAI Codex**(CLI 호출). 이 세션은 리뷰하지 않고 두 결과를 **대조하고 검증한다**:
코드를 짠 세션은 자기 판단에 끌려가지만, 처음 보는 쪽은 그렇지 않다. 겹치는 지적은
신뢰도가 높고, 한쪽만 낸 지적은 검증 대상이다.

**Input**: $ARGUMENTS

## 1. 리뷰 대상 diff 확보

- `$ARGUMENTS`가 비어 있으면: 로컬 변경분 — 추적 파일(스테이징 포함) + **새 파일**
  ```bash
  git diff HEAD   # HEAD 기준이라 staged 도 포함된다. --cached 를 또 붙이면 같은 hunk 가 두 번 들어간다
  git ls-files --others --exclude-standard -z \
    | xargs -0 -I{} git diff --no-index -- /dev/null {}   # untracked 는 git diff 에 안 나온다
  ```
  둘 다 비면 최근 커밋 `git show HEAD`를 대상으로 삼는다.
- `$ARGUMENTS`가 PR 번호/URL이면: `$PR_CLI pr diff <n>` 로 diff 확보 — `PR_CLI` 는 레포마다
  `origin` 호스트로 고른다(`github.com` → `gh`, Gitea → `gt`; 두 CLI 의 `pr diff`·`pr checkout` 은 같다).
  이때 두 리뷰 축이 diff
  밖 파일을 열면 **로컬 체크아웃 내용**을 보게 된다 — 작업 트리가 깨끗하면 `$PR_CLI pr checkout <n>`
  후 돌리고, 아니면 그 한계를 리포트에 적는다.

모은 diff 를 임시 폴더에 저장한다. 두 리뷰어가 같은 파일을 읽어야 하므로 2단계보다 먼저 만든다.
셸 변수는 다음 Bash 호출까지 남지 않으니, 출력된 경로를 2단계에 그대로 옮겨 적는다.

```bash
T=$(mktemp -d /tmp/cross-review.XXXX); echo "$T"   # 위 diff 명령들의 출력을 "$T/diff.patch" 에 쓴다
```

diff가 비어 있으면 "리뷰할 변경 없음"으로 보고하고 중단. diff가 크면(수백 줄+)
데이터·생성물 덩어리는 빼고 **로직 파일만** 추려 리뷰 신호를 높인다.

## 1.5 Blast radius — "바뀌지 않았지만 검토할 것"

diff는 *무엇이 바뀌었나*만 말해준다. *그래서 어디가 깨지나*는 모른다. 두 리뷰 축에
넘기기 전에 **diff 밖 영향권**을 뽑는다. 인덱스를 만들지 않으므로 stale 될 것이 없다.

```bash
# 변경 파일 목록 (PR 모드면 `$PR_CLI pr diff <n> --name-only`)
changed() { git diff --name-only HEAD; git ls-files --others --exclude-standard; }

# (a) 역참조 — 바뀐 모듈을 require/import 하는 파일
changed | sort -u | while IFS= read -r f; do
  case "$f" in *.js|*.ts|*.tsx) base=$(basename "${f%.*}");; *) continue;; esac
  rg -l "(require|from)\s*\(?\s*['\"][^'\"]*${base}['\"]" . --glob '!node_modules' </dev/null 2>/dev/null
done | sort -u

# (b) 동반변경 — 히스토리상 같은 커밋에 자주 등장한 파일 (import 관계가 없어도 잡힌다)
changed | sort -u | while IFS= read -r f; do
  git log --full-diff --format='C%H' --name-only -- "$f" </dev/null \
    | awk -v t="$f" 'function flush(){if(n>1&&n<20)for(i=1;i<=n;i++)if(f[i]!=t)print f[i];n=0}
                     /^C/{flush();next} NF{f[++n]=$0} END{flush()}' \
    | sort | uniq -c | sort -rn | head -5
done | sort -rn
```

> **셸 함정 세 개** — 실측으로 확인했다. ① `rg` 에 **경로 인자(`.`)와 `</dev/null` 을 반드시**
> 준다. 경로 없이 쓰면 rg 가 stdin 을 읽어 `while` 루프의 입력을 삼켜 **첫 파일만 처리하고
> 조용히 끝난다**(빈 결과처럼 보인다). ② `$CHANGED` 를 `for` 로 돌리지 말고 위처럼 한 줄씩
> 읽는다 — 공백 있는 경로가 깨지고, `awk -v` 에 개행이 섞여 `newline in string` 으로 죽는다.
>  ③ `git log -- <path>` 에는 **`--full-diff` 가 필수**다. pathspec 은 커밋만 고르는 게 아니라
> `--name-only` 출력도 그 파일 하나로 좁혀서, 커밋마다 파일이 1개로 보이고(`n>1` 탈락) 동반변경이
> **항상 빈 결과**가 된다. awk 의 `END{flush()}` 는 마지막(가장 오래된) 커밋 그룹을 빠뜨리지 않게 한다.

결과에서 **diff에 포함되지 않은 파일만** 남겨 "참조 대상" 목록으로 만들고, 2단계의 두
축에 함께 넘긴다. 특히 이 두 부류를 노린다:

- **카운터·카탈로그 정합** — diff가 어떤 숫자·목록을 고쳤으면 그 숫자의 *출처* 파일을 연다.
  (실제 사례: `CLAUDE.md` 훅 카운트를 고치면서 `hooks/hooks.json`을 안 봐서 틀린 값을 커밋. diff만 보면 완벽히 타당해 보이므로 두 리뷰 축 모두 통과했다. 지금은 `scripts/ci/validate-hooks.js`가 이 부류를 기계로 잡는다.)
- **import 없는 커플링** — (b)만 잡는 종류. 예: `install/menu.js` 와 `tests/.../workloads.test.js` 는
  import 관계가 없는데 워크로드 키가 양쪽에 걸쳐 있어 6회 동반변경됐다.

**한계를 알고 쓴다.** (b)는 히스토리 깊이가 필요하다 — 커밋이 1~2개뿐인 신규 파일에서는
빈 결과가 정상이며, 그때는 (a)에만 의존한다. 목록이 20개를 넘으면 상위 5개만 쓰고
**잘랐다는 사실을 리포트에 남긴다**(조용한 절단 금지).

## 2. 두 리뷰어를 한 메시지에서 같이 띄운다

에이전트는 백그라운드로, Codex 는 포그라운드로 돌아 서로를 기다리지 않는다. 둘에게 1단계의
`diff.patch` 경로를 준다(내용을 프롬프트에 직접 넣으면 길이·이스케이프 문제가 난다).

**(A) Claude — `code-reviewer` 에이전트.** 지시문에는 넷만 적는다: diff 경로, 1.5 의 참조 대상
파일 목록, 이 변경이 해야 하는 일(요구사항·스펙 경로), 읽기 전용이라는 것. **이 세션의 의견이나
의심 가는 곳은 적지 않는다** — 적으면 그 의견이 그대로 돌아온다. 모델은 에이전트에 정해져 있다.

**(B) Codex.** 프리플라이트: `codex --version`이 non-zero면 Codex는 건너뛰고 Claude 단독
리뷰임을 사용자에게 알린다.

```bash
T=/tmp/cross-review.XXXX   # 1단계에서 출력된 경로
REFS=""                    # 1.5 의 참조 대상 파일들(공백 구분, 없으면 비워 둔다)
# 모델은 핀하지 않는다 — codex CLI 설정(~/.codex/config.toml)의 기본 모델을 그대로 쓴다
codex exec --skip-git-repo-check --sandbox read-only --web-search disabled -o "$T/review.md" \
  "Review the diff in $T/diff.patch. ${REFS:+Also check these files that depend on it: $REFS. }\
Report only: correctness bugs, security \
issues (injection/secret/auth), missing error handling, missed edge cases. \
Tag severity CRITICAL/HIGH/MEDIUM/LOW with file:line. Skip style. \
Say 'No issues' if clean." </dev/null >/dev/null 2>"$T/codex.log"
echo "rc=$?"; grep -m1 '^model:' "$T/codex.log"
```

- **`--web-search disabled` 를 뺀 채로 돌리지 않는다.** Bedrock 제공자에서 Codex 가 웹 검색을
  시도하면 연결이 끊기고, 재시도 5번이 다 실패하면 답 없이 끝난다(2026-12-25 실측: 켜면 7회 중
  4회 실패, 끄면 5회 모두 성공. 찾은 결함 수준은 같았다).
- **`-o` 가 결과 채널이다.** 최종 답만 `review.md` 에 남는다. stdout 은 같은 내용의 사본이라 버린다.
- **stderr 를 버리지 말고 로그로 받는다.** 헤더(`model:`·`provider:`·`sandbox:`)와 오류가 전부
  여기 나온다. 예전처럼 `2>/dev/null` 하면 인증 만료·네트워크 실패가 **빈 출력 = 이상 없음**처럼
  보인다. `rc≠0` 이거나 `review.md` 가 비었으면 `tail -20 "$T/codex.log"` 를 보여주고 "Codex 실패,
  Claude 단독 리뷰"로 보고한다 — 절대 "No issues" 로 취급하지 않는다.
- 리포트에는 `model:` 줄의 실제 모델을 적는다.
- `approval: on-request` 설정이면 로그에 "immediately rejects approval requests" 경고가 찍힌다.
  read-only 리뷰는 승인이 필요한 행동을 하지 않으므로 무시해도 된다.

Codex 는 끝날 때 한 번에 출력한다. Bash `timeout` 을 600000(10분)으로 준다.

## 3. 대조·종합·검증

- 두 축이 **공통 지적**한 항목 → 신뢰도 높음, 최상단.
- 한쪽만 지적한 항목 → 소스 명시(`[codex]` / `[claude]`)하고 나열.
- 두 리뷰어가 약한 **파일 간 정합**(두 스크립트의 플래그·상수, 카탈로그와 코드의 키, 프로젝트
  관례)은 이 세션이 직접 대조한다.
- **직접 검증이 핵심**: 둘 다 knowledge cutoff·코드 오독이 있을 수 있다. 지적을 그대로
  받아쓰지 말고 확인한 것만 **CONFIRMED**로, 확인 못 한 건 **PLAUSIBLE**로 구분한다.
  CRITICAL·HIGH 는 실패하는 테스트나 재현 스크립트를 **실행해서** 확인하고 명령과 출력을 붙인다.
  스크립트는 임시 폴더에 두고 작업 트리를 바꾸지 않는다. 운영 환경·외부 서비스가 필요해 실행할 수
  없으면 PLAUSIBLE 로 두고 이유를 적는다. MEDIUM·LOW 는 코드를 열어 확인하면 된다.
- **이 변경이 안전하다고 보는 근거 하나**를 찾아 적는다(예: "이 함수는 이미 만료된 항목만 지운다").
  위험해 보이는 변경은 대개 사실 하나에 기대고 있다. 그 사실을 실제 코드로 실행해 확인하고,
  못 했으면 `미확인`이라고 적는다. 문서만 바뀐 diff 면 생략한다.
- 최종 출력: severity 내림차순 표 1개 + 안전 근거와 확인 여부 + 한 줄 요약. 사용자가 fix 여부 결정.

## 참고

- codex 호출 필수 3종: `</dev/null`(없으면 "Reading additional input from stdin" 에서 멈춘다)·
  `--skip-git-repo-check`(git 밖·미신뢰 디렉터리)·`-o <file>` + `2><log>`(결과와 진단 분리).
  codex 플러그인의 `codex:codex-cli-runtime` 스킬은 rescue 서브에이전트 전용 계약(companion
  `task`)이라 이 커맨드의 참고 자료가 아니다.
- 플러그인과의 관계: `/codex:review` 는 Codex 출력을 그대로 돌려주는 단일 축이고 포커스 지시를
  받지 않는다. `/codex:adversarial-review` 는 포커스를 받지만 역시 단일 축이다 — Codex 쪽만
  필요하면 플러그인 커맨드를 쓴다.
- 쓰기 권한(codex `--sandbox workspace-write`)은 리뷰엔 불필요. fix를 Codex에 시키려면
  사용자 승인 후에만.
