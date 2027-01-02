# Testing

## What to test

A test is a claim about what users of the code can observe: return values, errors, state
they can read back, and effects on outside systems. Judge each test with two imagined edits:

- **Break the behavior.** The test must fail. If it passes, the assertion is too loose, or
  the expected value comes from the code under test.
- **Change only the internals.** The test must still pass. If it fails, it is pinned to
  the implementation.

Rewrite or delete a test that fails either check.

## Which kind

Pick the cheapest test that would catch the failure. Not every change needs all three:

| Kind | Use for |
|---|---|
| Unit | Branching logic, parsing, calculation |
| Integration | API endpoints, database queries, anything where the wiring can be wrong |
| E2E | The few flows whose failure would stop users |

Money, auth, permissions, and data deletion or migration always get a test, including the
failure paths.

## Test first

- New behavior, or a bug with a cheap test path: write the test, see it fail for the
  expected reason, then make it pass (`superpowers:test-driven-development`).
- If a test would need heavy setup, brittle mocks, or production-only state, use the nearest
  executable check (a script, a repro command, a browser run) and say so in the report.

## Coverage

Coverage finds code that no test runs. It does not show that the tests are good, so there is
no default target. Read the uncovered lines, test the ones whose failure would matter, and
leave the rest. If a project sets its own threshold, follow it.

## When a test fails

Check isolation and mocks first. Fix the implementation, not the test, unless the test
contradicts the requirement.
