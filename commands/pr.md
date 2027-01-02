---
description: "Create a GitHub or Gitea PR from current branch with unpushed commits — discovers templates, analyzes changes, pushes"
argument-hint: "[base-branch] (default: main)"
workloads: [core]
---

# Create Pull Request

**Input**: `$ARGUMENTS` — optional, may contain a base branch name and/or flags (e.g., `--draft`).

**Parse `$ARGUMENTS`**:
- Extract any recognized flags (`--draft`)
- Treat remaining non-flag text as the base branch name
- Default base branch to `main` if none specified

---

## Phase 0 — PICK CLI

`gh` 레포와 `gt` 레포가 공존한다 — 레포마다 `origin` 호스트로 고른다. 이후 모든 `$PR_CLI` 는 이 값이다.

```bash
# github.com 이면 gh, 그 외(Gitea, 예: git.rastalion.dev)는 gt
PR_CLI=$(git remote get-url origin | grep -q 'github\.com' && echo gh || echo gt)
```

---

## Phase 1 — VALIDATE

Check preconditions:

```bash
git branch --show-current
git status --short
git log origin/<base>..HEAD --oneline
```

| Check | Condition | Action if Failed |
|---|---|---|
| Not on base branch | Current branch ≠ base | Stop: "Switch to a feature branch first." |
| Clean working directory | No uncommitted changes | Warn: "You have uncommitted changes. Commit or stash first." |
| Has commits ahead | `git log origin/<base>..HEAD` not empty | Stop: "No commits ahead of `<base>`. Nothing to PR." |
| No existing PR | `$PR_CLI pr list --head <branch> --json number` is empty | Stop: "PR already exists: #<number>. Use `$PR_CLI pr view <number> --web` to open it." |

If all checks pass, proceed.

---

## Phase 2 — DISCOVER

### PR Template

Search for PR template in order:

1. `.github/PULL_REQUEST_TEMPLATE/` directory — if exists, list files and let user choose (or use `default.md`)
2. `.github/PULL_REQUEST_TEMPLATE.md`
3. `.github/pull_request_template.md`
4. `docs/pull_request_template.md`

Gitea(`gt`) 레포는 위 경로 앞에 `.gitea/` 의 같은 이름(`.gitea/PULL_REQUEST_TEMPLATE.md`, `.gitea/pull_request_template.md`)을 먼저 본다.

If found, read it and use its structure for the PR body.

### Commit Analysis

```bash
git log origin/<base>..HEAD --format="%h %s" --reverse
```

Analyze commits to determine:
- **PR title**: Use conventional commit format with type prefix — `feat: ...`, `fix: ...`, etc.
  - If multiple types, use the dominant one
  - If single commit, use its message as-is
- **Change summary**: Group commits by type/area

### File Analysis

```bash
git diff origin/<base>..HEAD --stat
git diff origin/<base>..HEAD --name-only
```

Categorize changed files: source, tests, docs, config, migrations.

### Planning Artifacts

Check for the spec or plan this PR implements:
- `docs/superpowers/specs/`, `docs/superpowers/plans/`
- `.claude/plans/`, `.claude/prds/` (older plans)

Reference these in the PR body if they exist.

---

## Phase 3 — PUSH

```bash
git push -u origin HEAD
```

If push fails due to divergence:
```bash
git fetch origin
git rebase origin/<base>
git push -u origin HEAD
```

If rebase conflicts occur, stop and inform the user.

---

## Phase 4 — CREATE

### With Template

If a PR template was found in Phase 2, fill in each section using the commit and file analysis. Preserve all template sections — leave sections as "N/A" if not applicable rather than removing them.

### Without Template

Use this format, 40 lines at most. The reviewer can already see the file list, so spend the lines on what the diff doesn't say. Leave out a section that has nothing in it. Long logs and tables go in a comment, with a link.

```markdown
## Summary

<why this change exists, then what changes for the people who use it>

## Tradeoffs

<only the alternatives a reviewer would ask about, and why they lost>

## Blast radius

<what this could break outside the diff, and the one fact that makes it safe>

## Test plan

- [x] <command run and its result>
- [ ] <what was not verified, and why>

## Related Issues

<Closes/Fixes/Relates to #N>
```

### Create the PR

```bash
$PR_CLI pr create \
  --title "<PR title>" \
  --base <base-branch> \
  --body "<PR body>"
  # Add --draft if the --draft flag was parsed from $ARGUMENTS
```

---

## Phase 5 — VERIFY

```bash
# gh
gh pr view --json number,url,title,state,baseRefName,headRefName,additions,deletions,changedFiles
gh pr checks --json name,status,conclusion 2>/dev/null || true
# gt — JSON 필드명이 다르다
gt pr view --json number,url,title,state,base,head,additions,deletions,changed_files
gt pr checks --json name,state 2>/dev/null || true
```

To wait for CI: `node ~/.claude/_harness/scripts/pr-wait.js <number>`. It picks `gh` or `gt` and exits 0 (passed), 1 (CI failed), 2 (CLI or network error), 3 (no checks registered), or 8 (timed out). Right after a PR is created, `gh pr checks --watch` exits 1 when no check is registered yet, which looks like a failure.

---

## Phase 6 — OUTPUT

Report to user:

```
PR #<number>: <title>
URL: <url>
Branch: <head> → <base>
Changes: +<additions> -<deletions> across <changedFiles> files

CI Checks: <status summary or "pending" or "none configured">

Artifacts referenced:
  - <any PRDs/plans linked in PR body>

Next steps:
  - $PR_CLI pr view <number> --web   → open in browser
  - /cross-review <number>           → review the PR
  - gh pr merge <number> --squash --delete-branch                → merge when ready (gh)
  - gt pr merge <number> --method squash --delete-branch --yes   → merge when ready (gt)
```

---

## Edge Cases

- **No `gh` / `gt` CLI**: Stop with: "`$PR_CLI` is required." — GitHub CLI: <https://cli.github.com/>, Gitea: `gt`
- **Not authenticated**: Stop with: "Run `$PR_CLI auth login` first."
- **Force push needed**: If remote has diverged and rebase was done, use `git push --force-with-lease` (never `--force`).
- **Multiple PR templates**: If `.github/PULL_REQUEST_TEMPLATE/` (or `.gitea/PULL_REQUEST_TEMPLATE/`) has multiple files, list them and ask user to choose.
- **Large PR (>20 files)**: Warn about PR size. Suggest splitting if changes are logically separable.
