# Git Workflow

## 파이프라인 (항상 이 순서)

코드 변경을 반영하는 방법은 **하나뿐**이다: `브랜치 → 커밋 → 푸시 → PR → 머지`.
"작은 변경이라서", "문서만 고쳐서", "이미 main 에 있으니" 는 예외 사유가 아니다.

```bash
git switch -c <type>/<slug>          # 1. feat/, fix/, refactor/, docs/, chore/ …
git commit -m "<type>: <설명>"       # 2. 커밋 (여러 개 가능)
git push -u origin <branch>          # 3. 푸시
gh pr create --fill                  # 4. PR (본문은 아래 규칙대로 작성)
node ~/.claude/_harness/scripts/pr-wait.js   #  CI 를 기다린다: 0 통과, 1 실패, 3 검사 없음 (gh·gt 자동)
gh pr merge --squash --delete-branch # 5. 머지 + 브랜치 정리
git switch main && git pull          # 6. 로컬 동기화
```

**PR CLI 는 레포마다 `git remote get-url origin` 의 호스트로 고른다** — `gh` 레포와 `gt` 레포가
공존하므로 일괄 치환하지 않는다. `github.com` 이면 `gh`, Gitea 인스턴스(예: `git.rastalion.dev`)면
`gt`. `gt` 는 하위 명령이 같고(`pr create --fill`·`pr view`·`pr checks`)
머지만 다르다: `gt pr merge --method squash --delete-branch --yes`. JSON 필드명도 다르다
(`baseRefName`→`base`, `changedFiles`→`changed_files`).

**기본 브랜치(`main`/`master`)에 직접 커밋·푸시하지 않는다.** 이미 main 에서
작업을 시작해버렸으면 커밋 전에 `git switch -c <branch>` 로 옮긴다.

세션에서 사용자가 "커밋해줘", "푸시해줘", "PR 올려줘" 중 **일부만** 말했더라도
파이프라인의 남은 단계까지 이어서 수행한다. 중간에 멈춰 세울 이유(리뷰 대기,
CI 확인 등)가 있으면 멈추는 이유를 한 줄로 말한다.

### 예외 (직접 푸시 허용)

- 사용자가 명시적으로 "main 에 직접" 이라고 지시한 경우
- 릴리스 태그 푸시 (`git push --tags`)
- 원격이 없는 로컬 전용 레포

강제 게이트: 훅이 기본 브랜치 푸시를 실행 전에 붙잡아 사용자에게 확인을 받는다
(`strict` 프로파일은 차단). 의도적 직행은 `HARNESS_ALLOW_MAIN_PUSH=1`.

## Commit Message Format
```
<type>: <description>

<optional body>
```

Types: feat, fix, refactor, docs, test, chore, perf, ci

커밋과 PR 에 Claude 서명(`Co-Authored-By`, "Generated with …")을 붙이지 않는다.

## Pull Request Workflow

When creating PRs:
1. Analyze full commit history (not just latest commit)
2. Use `git diff [base-branch]...HEAD` to see all changes
3. Draft comprehensive PR summary
4. Include test plan with TODOs
5. Push with `-u` flag if new branch

> For the full development process (planning, TDD, code review) before git operations,
> see [docs/rules-reference/development-workflow.md](../../docs/rules-reference/development-workflow.md).
