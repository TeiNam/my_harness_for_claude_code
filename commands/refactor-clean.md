---
description: Safely identify and remove dead code with verification after each change.
workloads: [core]
---

# Refactor Clean

Safely identify and remove dead code with test verification at every step.

## Step 1: Detect Dead Code

Run analysis tools based on project type:

| Tool | What It Finds | Command |
|------|--------------|---------|
| knip | Unused JS/TS exports, files, dependencies | `npx knip` |
| vulture | Unused Python code | `uvx vulture src/` |
| deadcode | Unused Go code | `deadcode ./...` |
| cargo-udeps | Unused Rust dependencies | `cargo +nightly udeps` |

If no tool is available, use Grep to find exports with zero imports:
```
# Find exports, then check if they're imported anywhere
```

## Step 2: Categorize Findings

Sort findings into safety tiers:

| Tier | Examples | Action |
|------|----------|--------|
| **SAFE** | Unused utilities, test helpers, internal functions | Delete with confidence |
| **CAUTION** | Components, API routes, middleware | Verify no dynamic imports or external consumers |
| **DANGER** | Config files, entry points, type definitions | Investigate before touching |

## Step 3: Safe Deletion Loop

Start from a clean tree: if `git status --short` shows anything, ask the user to commit or stash it first. The undo step below discards every uncommitted edit in the files it touches, including edits that were there before you came.

Run the full test suite once for a baseline. Then, for each SAFE item:

1. **Delete the dead code**
2. **Run the tests that cover it**
3. **Tests fail** — undo only this item with `git restore --staged --worktree -- <files you changed>` and skip it
4. **Tests pass** — commit this item on its own, so the next undo cannot reach it

Run the full suite again after the last item.

## Step 4: Handle CAUTION Items

Before deleting CAUTION items:
- Search for dynamic imports: `import()`, `require()`, `__import__`
- Search for string references: route names, component names in configs
- Check if exported from a public package API
- Verify no external consumers (check dependents if published)

## Step 5: Consolidate Duplicates

After removing dead code, look for:
- Near-duplicate functions (>80% similar) — merge into one
- Redundant type definitions — consolidate
- Wrapper functions that add no value — inline them
- Re-exports that serve no purpose — remove indirection

### When the structure changes, not only the amount of code

Merging, inlining, and moving can change behavior, so a green baseline is not enough:

1. **Pin the current behavior first.** Write a test or record real outputs from the code as it is now, and check that the pin fails when you break the behavior. Type checks and lint are not a pin.
2. **Name what gets simpler**: a branch, a layer, or a state that can no longer occur. If you can't name one, leave the code alone.
3. **Delete first, then reshape**, in small steps that each keep the pin green.
4. **Move every caller and delete the old API in the same change.** No shims and no second path, unless users outside this repo depend on it.
5. **Search strings, docs, and config for the old name.** Rename tools miss those.

## Step 6: Summary

Report results:

```
Dead Code Cleanup
──────────────────────────────
Deleted:   12 unused functions
           3 unused files
           5 unused dependencies
Skipped:   2 items (tests failed)
Saved:     ~450 lines removed
──────────────────────────────
All tests passing PASS:
```

## Rules

- **Never delete without a green baseline**
- **One deletion, one commit**
- **Skip if uncertain** — Better to keep dead code than break production
- **Clean first, restructure later** — separate commits
