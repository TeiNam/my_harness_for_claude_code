# Feature map example

A fictional app, Notes, with a browser UI and a CLI. `control-notes` stands for the project's own driver.

## Contents

- [The index: `features/README.md`](#the-index-featuresreadmemd)
- [One feature: `features/create-note.md`](#one-feature-featurescreate-notemd)

## The index: `features/README.md`

```markdown
# Notes verification map

## Baseline

- Launch at `http://127.0.0.1:4173` with `NOTES_DATA_DIR=/tmp/notes-verify-$RUN_ID`.
- Seed notes titled `Quarterly plan` and `Grocery list`.
- `control-notes doctor` reports the expected URL, data directory, and build.

## Proof

- UI: an ARIA snapshot and a screenshot that shows which app it is.
- CLI: the command, stdout, stderr, and exit code.
- Saved data: a second, read-only view of the stored value.
- Record the feature ID and entry point with each artifact.
- A path you could not reach: the command you tried and the missing precondition.

## Features

- [Create a note](./create-note.md) — browser and CLI creation, cancel, persistence.
```

## One feature: `features/create-note.md`

Keep these four H2 sections, in this order. Leave implementation details out.

```markdown
# Create a note

A user saves a titled note from the browser or CLI, or cancels a draft.

## Sub-features

- `create-save` saves a title and body.
- `create-cancel` discards a draft.
- `create-cli` creates the same note from the terminal.

## How to get to it (user POV)

- Choose `New note` in the toolbar.
- Press `n` while focus is outside a text field.
- Run `notes create --title <title> --body <body>`.

## Driving it with control-notes

Preconditions: baseline state, and no note titled `Release checklist`.

- **Open.** `control-notes browser click --role button --name "New note"`. A form named `Note editor` appears with focus in `Title`.
- **Fill in.** `control-notes browser fill --role textbox --name "Title" --value "Release checklist"`. `Save note` becomes enabled.
- **Save.** `control-notes browser click --role button --name "Save note"`. The status `Note saved` appears.
- **Confirm it persisted.** Go to `All notes` and reopen the note. The saved title is there.
- **Cancel.** Open a new note, type `Discard me`, choose `Cancel`. The list has no `Discard me`.
- **CLI.** `control-notes cli -- notes create --title "CLI note" --body "x" --format json`. Exit code `0`, and stdout has the new ID.
- **Proof.** `control-notes browser screenshot --path artifacts/create-note/list.png` shows both notes.

## Gotchas

- `n` types a character when a text field has focus.
- Titles are trimmed on save. Check the displayed title, not the input.
- The `Note saved` status is not proof by itself. Reopen the note.
```
