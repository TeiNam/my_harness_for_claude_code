# 훅 정책

훅을 추가하거나 제거하려 할 때 읽는다. 쓰는 법은 [`hooks/README.md`](../hooks/README.md) 에 있다.

## 1. 판정 기준

**훅은 "되돌리기 어려운 행위"만 다룬다.**

모델이 좋아질수록 훅을 늘리면 답변 품질이 *내려간다*. 스스로 판단해서 하려던 일을 매번 끼어들어
되돌리기 때문이다. 이유는 비용이 아니라 **간섭**이다 — 모델은 지시가 많을 때보다 *서로 반대되는
지시*가 있을 때 무너지고, 편집할 때마다 끼어드는 경고가 그 충돌의 가장 큰 공급원이었다. 그래서
`Edit`·`Write`·`Stop` 에 붙는 훅은 **0개**다. 품질 점검은 사람이 부를 때 커맨드로 돈다
(`/cross-review`, `/quality-gate`).

새 훅은 두 질문을 모두 넘겨야 한다.

1. **막는 행위가 되돌리기 어려운가**, 또는 다른 주입 경로가 아예 없는가
2. **커맨드·rule·스킬로 되지 않는가** — rule 로 적었는데도 위반이 실제로 일어났는가

## 2. 지금 있는 훅 — **훅 2그룹**

(이 숫자는 `scripts/ci/validate-hooks.js` 가 `hooks.json` 과 대조한다.)

| id | 이벤트 | 왜 있나 |
|---|---|---|
| `pre:bash:dispatcher` | PreToolUse(Bash) | `rules/common/git-workflow.md` 가 main 직행을 금지하는데도 위반이 실제로 있었다. 커밋 검사를 건너뛴 커밋은 뒤늦게 드러난다 |
| `subagent:budget` | SubagentStart | 서브에이전트는 SessionStart 컨텍스트를 상속하지 않아 다른 주입 경로가 없다. 리뷰·감사 에이전트에는 "결함을 빠짐없이 보고한다"는 변형을 준다 |

### git 훅이 지키는 것

- **`if: "Bash(git *)"` 필터를 걸지 않는다.** 걸면 git 명령일 때만 떠서 빠르지만, `timeout`·`nice` 로 감싼
  명령에서는 Claude Code 가 훅의 `ask` 를 무시하고 그대로 실행한다(2.1.358 실측 — 차단은 지켜진다). 대신
  node 를 두 번 띄우던 것을 한 번으로 줄였다.
- **판정은 문자열 검색이 아니라 명령 해석으로 한다**(`scripts/lib/shell-commands.js`). 문자열로 찾던 때는
  커밋 메시지·heredoc·`grep` 인자에 적힌 글을 명령으로 착각했고, `git -C … push`·`push origin HEAD` 는 놓쳤다.
- **exit 0 과 함께 쓴 stderr 는 아무도 못 본다**(공식 문서: *"Claude never sees stderr from a hook that exits 0"*).
  main 푸시 경고가 2026-12-25 까지 이렇게 나가 효과가 없었다. 알릴 것이 있으면 stdout 의 JSON 으로 낸다 —
  사용자 확인은 `permissionDecision: "ask"`, Claude 에게 줄 정보는 `additionalContext`.
- **훅 고장이 평범한 명령을 막지 않는다.** 검사가 오류를 내면 통과시킨다.
- **실행 줄은 설치본을 먼저 찾고 프로젝트 폴더는 마지막에 본다.** 순서가 반대면 남의 레포를 열고 Bash 를 쓰는
  순간 그 레포에 든 같은 이름의 스크립트가 실행된다(2026-12-25 까지 그랬다).
- 무심코 고르는 지름길을 막는 것이 목적이다. 작정한 우회까지 쫓지 않는다.

판정 로직을 바꿀 때는 시험을 먼저 더하고, 지난 기록의 실제 명령으로 오탐이 없는지 본다.

## 3. 프로파일

`HARNESS_HOOK_PROFILE` 은 훅 수를 바꾸지 않는다. `minimal`(기본)·`standard` 는 main 푸시를 확인받고
`strict` 는 막는다. 설치가 `settings.json` 의 `env` 에 `minimal` 을 적는다 — 암묵적 기본값은 사용자가 볼 수도
바꿀 수도 없기 때문이다. 이미 값이 있으면 건드리지 않고, 유효하지 않은 값은 고치지 않고 알린다.

## 4. 병합 — `scripts/install/merge-hooks.js`

- **선언적이다.** 실행 후 `settings.json` 의 하네스 소유분은 `hooks.json` 과 정확히 같다.
- **소유권은 `id` 가 아니라 실행하는 스크립트로 판정한다.** Claude Code 가 그 파일을 다시 쓸 때 스키마에 없는
  키(`id`·`description`)를 떨어뜨리기 때문이다. 은퇴한 실행기(`plugin-hook-bootstrap.js`·`run-with-flags.js`)도
  알아보므로, 예전에 켜 둔 훅은 재설치할 때 걷힌다.
- 다른 프로그램의 훅(Orca·iTerm2 등)은 표식이 없어 보존된다. 먼저 `--dry-run` 으로 걷힐 목록을 본다.

## 5. 은퇴 이력

다시 들이기 전에 이유가 여전히 참인지 본다. 코드는 git 에 남아 있다
(`git log --diff-filter=D --oneline -- scripts/hooks/`).

| 날짜 | 무엇 | 왜 |
|---|---|---|
| 2026-12-25 | 선택 설치 28그룹 전체, git 훅 안의 strict·standard 전용 4종(`auto-tmux-dev`·`tmux-reminder`·`commit-quality`·`gateguard`) | 설치돼 있지 않았고 9월 25일 뒤로 결과물이 없었다. 스크립트 36개와 그 시험이 훅 코드의 95% 였다 |
| 2026-08-16 | 세션 수명 주기 4종(`session:start`·`stop:session-end`·`stop:cost-tracker`·`session:end:marker`)을 선택 설치로 내림 | 아무도 읽지 않는 파일을 매번 썼거나, 커맨드가 같은 일을 했다 |
| 2026-08-16 | 어디에도 등록되지 않은 스크립트 7개 | 고아 파일 |
| 2026-08-15 | `post:bash:dispatcher` 를 선택 설치로 내림 | minimal 에서는 Bash 호출마다 node 를 띄워 아무 일도 하지 않았다 |

루프를 돌릴 때 켜던 계측(무한 루프 감지, 컨텍스트 경고, 비용 기록)도 2026-12-25 에 함께 없앴다. 반복 실행은
Claude Code 의 `/loop`·`/goal` 과 Orca 가 맡는다.
