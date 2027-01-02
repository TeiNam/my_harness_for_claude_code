# Coding Style

## Immutability (CRITICAL)

ALWAYS create new objects, NEVER mutate existing ones:

```
// Pseudocode
WRONG:  modify(original, field, value) → changes original in-place
CORRECT: update(original, field, value) → returns new copy with change
```

Rationale: Immutable data prevents hidden side effects, makes debugging easier, and enables safe concurrency.

## Core Principles

### KISS (Keep It Simple)

- Prefer the simplest solution that actually works
- Avoid premature optimization
- Optimize for clarity over cleverness

### DRY (Don't Repeat Yourself)

- Extract repeated logic into shared functions or utilities
- Avoid copy-paste implementation drift
- Introduce abstractions when repetition is real, not speculative

### YAGNI (You Aren't Gonna Need It)

- Do not build features or abstractions before they are needed
- Avoid speculative generality
- Start simple, then refactor when the pressure is real

## File Organization

MANY SMALL FILES > FEW LARGE FILES:
- High cohesion, low coupling
- 200-400 lines typical, 800 max
- Extract utilities from large modules
- Organize by feature/domain, not by type

## Errors and Validation: at the boundary

- Validate where data enters (user input, API responses, files, env, DB rows): parse it into a typed value with a schema where available, and fail fast with a clear message. Inside, trust those types; don't check again.
- Handle an error where you can do something about it: recover, retry, or tell the user. Elsewhere let it propagate, with context.
- Never swallow an error. Log the detail on the server; show users a message they can act on.
- Before you add a guard, ask whether that state is legitimate. If it should never exist, fix what produced it.

## Naming Conventions

- Variables and functions: `camelCase` with descriptive names
- Booleans: prefer `is`, `has`, `should`, or `can` prefixes
- Interfaces, types, and components: `PascalCase`
- Constants: `UPPER_SNAKE_CASE`
- Custom hooks: `camelCase` with a `use` prefix

## Code Smells to Avoid

### Deep Nesting

Prefer early returns over nested conditionals once the logic starts stacking.

### Magic Numbers

Use named constants for meaningful thresholds, delays, and limits.

### Pass-through Layers

Inline a wrapper with one caller and an adapter with one implementation.

### Scattered State

Use one state type or lookup table, not booleans that must stay in sync.

### Long Functions

Split large functions into focused pieces with clear responsibilities.

## Dependencies — Latest Stable

In every language, use the latest stable release of each library or package you add, install, or update.

- Look the version up at the time of writing; versions from training data are stale. Prefer commands that resolve it (`npm i <pkg>`, `uv add <pkg>`, `cargo add <crate>`, `go get <mod>@latest`), or check the registry (`npm view <pkg> dist-tags`, PyPI `https://pypi.org/pypi/<pkg>/json` → `info.version`, `cargo search <crate> --limit 1`).
- Stable only: no alpha/beta/rc/canary unless asked. A registry's `latest` tag can point at a pre-release, so check it.
- Stay within the project's declared constraints (`engines`, `rust-version`, `requires-python`, peer dependencies). If the latest needs a newer toolchain, use the newest compatible version and say so.
- When you touch an existing dependency, move it to the latest stable too. Read the changelog for a major bump, put the upgrade in its own commit, and run the tests.
- Python always goes through uv, in any project: `uv add` / `uv sync` / `uv run --no-project --with <pkg>` / `uvx <tool>` / `uv tool install` / `uv python install` — never `pip`, `pipx`, `poetry`, `pipenv`, `conda`, or `python -m venv`. Details in `rules/python/coding-style.md`.

## Tool Use

- Batch independent reads, searches, and commands into one turn as parallel tool calls instead of one call per turn.
- For small changes, edit only the affected lines; rewrite a whole file only when most of it changes.

## 작업 범위와 검증량

- 바꾼 부분의 테스트를 한 번, 전체 테스트는 마지막에 한 번 돌린다.
- 요청이 없으면 벤치마크, 전후 비교, 통과한 테스트의 재실행을 하지 않는다.
- 요청받은 일만 한다. 다른 문제는 고치지 말고 마지막에 적는다.
- 테스트는 사용자가 볼 수 있는 동작을 확인한다. 동작을 깨면 실패하고 내부만 바꾸면 통과해야 한다. 커버리지 숫자를 채우려고 쓰지 않는다.
- 같은 전제로 고친 것이 두 번 실패하면, 세 번째 수정 전에 그 전제부터 직접 시험한다.
- 성능 수치를 보고할 때는 작업이 실제로 실행됐는지, 오류는 없었는지, 무엇이 병목인지 함께 확인한다.
- 재현이 어려운 버그나 마이그레이션 같은 위험한 변경은 필요한 만큼 검증한다.
- 다른 에이전트의 반대는 의견이다. 직접 확인해서 틀렸으면 이유를 남기고 계속한다. 사용자 지시, 권한 거부, 훅 차단은 그대로 따른다.

## Code Quality Checklist

Before marking work complete:
- [ ] Code is readable and well-named
- [ ] Functions are small (<50 lines)
- [ ] Files are focused (<800 lines)
- [ ] No deep nesting (>4 levels)
- [ ] Input validated at the boundary, no swallowed errors
- [ ] No hardcoded values (use constants or config)
- [ ] No mutation (immutable patterns used)
- [ ] New or updated dependencies are on the latest stable version (checked, not recalled)
