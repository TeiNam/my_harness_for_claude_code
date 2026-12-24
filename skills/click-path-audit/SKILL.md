---
name: click-path-audit
description: "Trace every user-facing button/touchpoint through its full state change sequence to find bugs where functions individually work but cancel each other out, produce wrong final state, or leave the UI in an inconsistent state. Use when: systematic debugging found no bugs but users report broken buttons, or after any major refactor touching shared state stores."
origin: community
workloads: [frontend]
---

# Click-Path Audit

Ordinary debugging asks whether a handler exists, crashes, or returns the right type. This audit asks whether **the final state matches what the button promises** — because one call can silently undo another.

The bug behind it: a "New Email" button did nothing, and a review that found 54 other bugs missed it.

```ts
onClick={() => {
  store.setComposeMode(true)   // composeMode = true
  store.selectThread(null)     // also sets composeMode = false
}}
```

Both functions exist, neither crashes, the types are right. `selectThread` resets a field it doesn't own.

## Procedure

1. **Map the stores first.** For every action in scope, list the fields it sets and the fields it resets. Mark each reset of a field that belongs to another action — these are the suspects.

   ```
   emailStore
     setComposeMode(b)  sets composeMode
     selectThread(t)    sets selectedThread, messages   RESETS composeMode, composeData  ← not its own
   ```
2. **Trace each touchpoint.** For every button, toggle and submit, follow the calls in order and write down the value of each field after each call. Include effects that watch those fields.
3. **Compare the final state with the label.** "Save" must have saved, "New" must be open.

## What to look for

| Pattern | Sign |
|---|---|
| Sequential undo | A later call resets what an earlier one set |
| Async race | Two requests write the same field; the last to finish wins |
| Stale closure | The handler uses a value captured before the change (`setCount(count + 1)` twice adds 1) |
| Effect interference | An effect watches the field and puts it back |
| Dead path | The condition is always false when the button is reachable |
| Missing step | "Delete" sets a flag but never calls the API |

## Scope

- One reported button: trace it and every caller of the store actions it uses.
- After changing a store action: every consumer of that action.
- Whole app: finish the store map yourself first, then split the pages among at most three agents and give each one the map.

## Report

```
CLICK-PATH-01 [HIGH] "New Email" — ThreadList.tsx:42
Pattern: sequential undo
Trace: setComposeMode(true) → composeMode=true; selectThread(null) → composeMode=false
Expected: compose window open.  Actual: nothing happens.
Fix: swap the two calls, or stop selectThread from resetting composeMode.
```

Turn each confirmed finding into a failing test before fixing it. Wrong API responses, layout and performance problems are outside this audit.
