# Code Review Standards

## Purpose

Code review ensures quality, security, and maintainability before code is merged. This rule defines when and how to conduct code reviews.

## When to Review

**MANDATORY review triggers:**

- When a change is finished, once — not after every edit
- Before any commit to shared branches
- When security-sensitive code is changed (auth, payments, user data)
- When architectural changes are made
- Before merging pull requests

**Pre-Review Requirements:**

Before requesting review, ensure:

- All automated checks (CI/CD) are passing
- Merge conflicts are resolved
- Branch is up to date with target branch

## Review Checklist

Before marking code complete:

- [ ] Code is readable and well-named
- [ ] Functions are focused (<50 lines)
- [ ] Files are cohesive (<800 lines)
- [ ] No deep nesting (>4 levels)
- [ ] Input is validated at the boundary; no error is swallowed
- [ ] No hardcoded secrets or credentials
- [ ] No console.log or debug statements
- [ ] New behavior has a test that fails when the behavior breaks

## Security Review Triggers

**Load the `security-audit` skill as well when the change touches:**

- Authentication or authorization code
- User input handling
- Database queries
- File system operations
- External API calls
- Cryptographic operations
- Payment or financial code

## Review Severity Levels

| Level | Meaning | Action |
|-------|---------|--------|
| CRITICAL | Security vulnerability or data loss risk | **BLOCK** - Must fix before merge |
| HIGH | Bug or significant quality issue | **WARN** - Should fix before merge |
| MEDIUM | Maintainability concern | **INFO** - Consider fixing |
| LOW | Style or minor suggestion | **NOTE** - Optional |

## How to run a review

`/cross-review` is the default. It sends the change to `code-reviewer` (Claude Opus) and to
Codex at the same time, then compares and verifies what the two report. `code-reviewer` loads
the skill for the language it sees. Use `typescript-reviewer` on its own only for a TypeScript
or React review, and `easy-rdbms:rdbms-reviewer` for schemas and migrations.

## Common Issues to Catch

### Security

- Hardcoded credentials (API keys, passwords, tokens)
- SQL injection (string concatenation in queries)
- XSS vulnerabilities (unescaped user input)
- Path traversal (unsanitized file paths)
- CSRF protection missing
- Authentication bypasses

### Code Quality

- Large functions (>50 lines) - split into smaller
- Large files (>800 lines) - extract modules
- Deep nesting (>4 levels) - use early returns
- Swallowed errors, or guards that hide a state that should never exist
- Mutation patterns - prefer immutable operations
- Behavior that matters but has no test

### Performance

- N+1 queries - use JOINs or batching
- Missing pagination - add LIMIT to queries
- Unbounded queries - add constraints
- Missing caching - cache expensive operations

## Approval Criteria

- **Approve**: No CRITICAL or HIGH issues
- **Warning**: Only HIGH issues (merge with caution)
- **Block**: CRITICAL issues found

## Integration with Other Rules

This rule works with:

- [testing.md](testing.md) - What to test
- [rules/common/security.md](../../rules/common/security.md) - Security checklist
- [rules/common/git-workflow.md](../../rules/common/git-workflow.md) - Commit standards
- [agents.md](agents.md) - Agent delegation
