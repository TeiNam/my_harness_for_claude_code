---
name: create-verification-skill
description: "Generate or update a project-local `verify-<app>` skill that launches the real app, drives it the way a user does, and captures evidence. Use when the user asks for a way to verify a project by running it, or when its verify skill has drifted from the app. Any UI, CLI, API, or plugin. 트리거: \"검증 스킬 만들어\", \"앱을 직접 띄워서 확인하게 해줘\", \"verify 스킬 갱신\"."
origin: cursor/plugins pstack (MIT)
workloads: [core]
---

# Create a verification skill

Write `.claude/skills/verify-<app>/` in the target project: a tested recipe to launch the app, use a feature as a user would, and keep the proof. The reader is an agent in the middle of another task that has never seen the app.

If the project already has a `verify-*` skill, go to [Update an existing one](#update-an-existing-one).

Adapted from pstack by Lauren Tan. See [LICENSE](LICENSE).

## Safety

- Drive only an instance this run started, with its own data directory and port. Never production, a shared server, or the user's own session or data.
- Bind servers to `127.0.0.1`.
- Use test accounts and seed data. Keep tokens, passwords, and personal data out of the skill and the evidence.
- Stop only processes you started, by PID. Never kill by name.

## 1. Read the repo first

Find these in the code. Ask the user only what you cannot observe.

| Question | Look for |
|---|---|
| **Surface** — what does a user touch? | Web UI, CLI/TUI, desktop app, API, editor plugin, library. Pick the main one and note the rest |
| **Run** — how does it start? | The repo's own dev command, ports, env vars, seed data, auth |
| **Drive** — how can an agent use it? | An existing harness first. If there is none, use the table below |
| **Observe** — what can prove a result? | Screenshots, transcripts, response bodies, logs, exit codes, database rows |
| **Isolate** — can two instances run at once? | Ports, data directories, profiles. If not, write that in the skill |

| Surface | Default driver |
|---|---|
| Web, Electron | Playwright script (`npx playwright`) |
| CLI | The built binary in a temp directory |
| TUI | A `tmux` session of its own |
| API | `curl` or the project's HTTP test client |
| Obsidian plugin | A separate test vault with the built plugin copied in. Never the user's vault |

Claude Code's own `/run-skill-generator` and `/verify` record a launch recipe in `.claude/skills/run-<name>/` and `.claude/skills/verify/`. If one exists, link to it from **Launch** instead of writing a second recipe; this skill adds the feature map, the doctor check, and the evidence rules.

If the project does not build or start, report exactly where it fails. Fix it first only if the fix is small and the user's to approve. A recipe written against a broken base teaches wrong steps.

## 2. Write the skill

`SKILL.md` needs frontmatter: `name: verify-<app>`, and a `description` that names the app, the surface, and when to use it. Fill every section with real commands from this repo and leave no placeholders:

- **Launch** — the exact command, from an empty data directory, with migrations and seed data. Say how to tell it is *usable*, not just that a process answers.
- **Doctor** — one read-only check that this instance is worth driving: process up, right build, port owned by this run, auth valid. Run it first, and again after any failed drive.
- **Drive** — real selectors and commands. Prefer roles, labels, routes, and prompt text to coordinates and tab order. Wait for a state, not a fixed time.
- **Verify a fix** — how to run the version before the fix next to the fixed one: `git worktree add` at the base commit, with its own port and data. See [Judge a fix](#judge-a-fix).
- **Evidence** — what to capture and where. Use the real user path, not internal setters. Capture the action and the resulting state, and check side effects (files, rows, messages) through a second view. Watch what a dry-run mode really skips; don't trust its name.
- **Cleanup** — stop what this run started and remove its scratch state. Evidence stays.

Ship helper scripts only when a command is too long to repeat. Make them executable and show the call in the body.

## 3. Map the features

Create `features/README.md` and one file for each of the 3 to 5 main user-facing features. Link every file from `SKILL.md`. Follow [the example](references/feature-map-example.md).

List every entry point a user has. A proof through one entry point does not cover the others. If a journey lacks a precondition, report the failure and record why under `Gotchas`; never weaken the journey to make it pass.

## 4. Prove it

Run the skill's own instructions once: launch, doctor, drive one mapped feature, capture evidence, clean up. Then check:

- [ ] The evidence shows the user's action and its result
- [ ] The evidence still exists after cleanup
- [ ] No process, port, or temp data from this run is left
- [ ] `git status` shows only the new skill

If a check fails, fix the skill, clean up, and run step 4 again. A skill that was never run is a draft: say so if you could not run it, and why. If you used a stand-in (a container, a local stack), list the setup the real target still needs.

Report what was driven, where the evidence is, and which mapped features have not been driven yet.

## Judge a fix

Copy this procedure into the generated skill. "It works now" proves nothing when the symptom was never seen.

1. On the version **before** the fix, follow the reported steps and see the symptom **twice**. If it does not appear twice, there is no baseline: answer `판정 불가` and say what you tried.
2. On the fixed version, with the same data, settings, and steps, see twice that the symptom is gone **and** that the expected result appears. A blank screen also has no symptom.
3. Keep the same kind of evidence for both sides, each labeled with its commit.

Report one of `통과`, `실패`, `판정 불가`. Passing tests and a clean build are not evidence for this step.

## Update an existing one

Edit only the `verify-*` skill. Don't change product code in this pass.

1. Match `features/README.md` to the files beside it. Look through recent commits for user-facing features the map lacks.
2. Read the source of each mapped feature and note what no longer matches.
3. Launch once, run doctor, and drive every mapped feature.
4. Sort each mismatch:
   - The description is wrong → fix the map.
   - The app works but the recipe cannot drive it → fix the recipe and drive it again.
   - The app is broken → report it as a bug. Don't edit the map to hide it.
   - It needs something you lack (login, OS, paid plan) → record what, and what you tried.
5. Clean up. Report one result: no change needed, corrected, or blocked and by what.
