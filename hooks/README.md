# 훅

훅은 **되돌리기 어려운 행위**만 다룬다. 두 그룹뿐이고, 늘리기 전에 [`docs/hooks-policy.md`](../docs/hooks-policy.md) 의 판정 기준을 먼저 본다.

| id | 언제 | 하는 일 |
|---|---|---|
| `pre:bash:dispatcher` | Bash 명령을 실행하기 직전 | git 명령이 있으면 살펴본다. 커밋·푸시 검사를 건너뛰는 명령을 막고, 기본 브랜치로 바로 푸시하는 명령이면 사용자에게 확인을 받는다 |
| `subagent:budget` | 서브에이전트를 시작할 때 | 범위와 보고 규율을 짧게 넣어 준다. 세션 시작 훅의 내용은 서브에이전트에 닿지 않는다 |

## 설치

```bash
./install.sh --with-hooks                       # 설치와 함께 ~/.claude/settings.json 에 병합
node scripts/install/merge-hooks.js --dry-run   # 무엇이 바뀌는지 먼저 보기
node scripts/install/merge-hooks.js             # 병합만
node scripts/install/merge-hooks.js --uninstall # 하네스 훅만 걷기
```

- 이미 훅을 쓰고 있으면 `./install.sh` 를 다시 돌릴 때 묻지 않고 새 버전에 맞춘다. 바뀐 것이 없으면 쓰지 않는다.
- 쓰기 전에 `settings.json.bak.<시각>` 백업을 남긴다.
- **선언적이다**: 실행하고 나면 하네스 소유 훅은 `hooks.json` 과 정확히 같아진다. 은퇴한 훅은 걷히고, 다른 프로그램의 훅은 그대로 남는다.
- `settings.json` 의 `hooks` 를 손으로 고치지 않는다.

## 끄기와 바꾸기

`settings.json` 의 `env` 에 적는다.

| 변수 | 뜻 |
|---|---|
| `HARNESS_HOOK_PROFILE=strict` | 기본 브랜치 푸시를 묻지 않고 막는다. `minimal`(기본값)과 `standard` 는 확인을 받는다 |
| `HARNESS_ALLOW_MAIN_PUSH=1` | 기본 브랜치 푸시를 그냥 보낸다 |
| `HARNESS_DISABLED_HOOKS=<id>,<id>` | 하나씩 끈다: `pre:bash:block-no-verify`, `pre:bash:git-push-reminder`, `subagent:budget` |
| `HARNESS_SUBAGENT_BUDGET=off` | 서브에이전트 지침을 넣지 않는다 |

## 파일

| 파일 | 역할 |
|---|---|
| `hooks/hooks.json` | 병합할 훅 정의 |
| `scripts/hooks/pre-bash-dispatcher.js` | Bash 명령 직전의 입구. 아래 두 검사를 차례로 부른다 |
| `scripts/hooks/block-no-verify.js` | 커밋·푸시 검사 우회 차단 |
| `scripts/hooks/pre-bash-git-push-reminder.js` | 기본 브랜치 푸시 확인 |
| `scripts/hooks/subagent-budget.js` | 서브에이전트 지침 |
| `scripts/lib/shell-commands.js` | 셸 문자열에서 실제로 실행될 명령만 골라내는 해석기 |

시험은 `tests/hooks/` 와 `tests/lib/shell-commands.test.js` 에 있다. `tests/hooks/hooks-json.test.js` 는 `hooks.json` 의 실행 줄을 셸에서 그대로 돌린다.
