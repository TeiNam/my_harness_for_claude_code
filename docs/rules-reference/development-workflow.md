# Development Workflow

> This file extends [rules/common/git-workflow.md](../../rules/common/git-workflow.md) with the full feature development process that happens before git operations.

The Feature Implementation Workflow describes the development pipeline: research, planning, TDD, code review, and then committing to git.

## Feature Implementation Workflow

0. **Research & Reuse** _(mandatory before any new implementation)_
   - **GitHub code search first:** Run `gh search repos` and `gh search code` to find existing implementations, templates, and patterns before writing anything new.
   - **Library docs second:** Use primary vendor docs (official docs, CHANGELOG, registry — see the `documentation-lookup` skill) to confirm API behavior, package usage, and version-specific details before implementing.
   - **Exa only when the first two are insufficient:** Use Exa for broader web research or discovery after GitHub search and primary docs.
   - **Check package registries:** Search npm, PyPI, crates.io, and other registries before writing utility code. Prefer battle-tested libraries over hand-rolled solutions.
   - **Search for adaptable implementations:** Look for open-source projects that solve 80%+ of the problem and can be forked, ported, or wrapped.
   - Prefer adopting or porting a proven approach over writing net-new code when it meets the requirement.

1. **Plan First**
   - The built-in `/plan`, `superpowers:brainstorming` then `superpowers:writing-plans`, or the
     built-in `Plan` agent with `model: "opus"`, `effort: "xhigh"`
   - Before code, settle three things: the smallest change that meets the goal, the data
     shape it rests on, and how you will prove it works
   - Write a document only when someone will read it: a short spec when the requirements are open
     (`superpowers:brainstorming`), a design note when the work spans several PRs or people
   - Identify dependencies and risks
   - Break the work into units that each end in a check

2. **Test First**
   - `superpowers:test-driven-development` skill
   - Write tests first (RED)
   - Implement to pass tests (GREEN)
   - Refactor (IMPROVE)
   - What to test and when to skip: [testing.md](testing.md)

3. **Code Review**
   - `/cross-review` once the change is complete
   - Address CRITICAL and HIGH issues
   - Fix MEDIUM issues when possible

4. **Commit & Push**
   - Detailed commit messages
   - Follow conventional commits format
   - See [rules/common/git-workflow.md](../../rules/common/git-workflow.md) for commit message format and PR process

5. **Pre-Review Checks**
   - Verify all automated checks (CI/CD) are passing
   - Resolve any merge conflicts
   - Ensure branch is up to date with target branch
   - Only request review after these checks pass
