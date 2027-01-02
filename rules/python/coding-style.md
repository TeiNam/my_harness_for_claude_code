---
paths:
  - "**/*.py"
  - "**/*.pyi"
---
# Python

## Environment: uv only

Everything goes through **uv** — never bare `pip`, `python -m venv`, `virtualenv`, `poetry`, `pipenv`, `pyenv`, or `conda`.

| Need | Command |
|---|---|
| New project, dependency, dev dependency | `uv init`, `uv add <pkg>`, `uv add --dev <pkg>` |
| Install from the lockfile, run inside the env | `uv sync`, `uv run <cmd>` |
| A tool you won't keep | `uvx <tool>` |
| A one-off script that needs a package | `uv run --no-project --with <pkg> python script.py` — `--no-project` keeps uv from creating a `uv.lock` or `.venv` in whatever project you are standing in |
| Python itself | `uv python install <version>` after checking `uv python list`: a stable minor still in support, 3.12 or later for new code |

A project that still uses `poetry`, `pdm`, `pipenv`, `conda`, or `pip` + `requirements.txt`: propose moving it to uv first (`uvx migrate-to-uv` for Poetry, Pipenv, pip-tools, and pip; `uv init` plus `uv add` for PDM and Conda). Until the user agrees, change nothing about its dependencies: don't run the old tool, and don't add a `uv.lock` beside its lockfile.

## Defaults

- Format and lint with **ruff** alone: `uv run ruff format` and `uv run ruff check --fix`, with the import rules (`I`) enabled. It replaces black and isort.
- Type annotations on every function signature, in current syntax (`list[str]`, `X | None`).
- A fixed set of values is an `Enum` or `Literal`, and a `match` over it ends with `case _: assert_never(x)`, so the type checker reports a case you forgot.
- Two IDs or units that share a primitive type get a `NewType`. State with variants is a union of dataclasses, not one class full of `None` fields.
- `pathlib.Path` over `os.path` joins; `logging` over `print` in code that ships.
- Tests are pytest: `uv run pytest`.
- FastAPI: load the `fastapi-backend-best-practices` skill first. Data analysis: `python-data-analysis`.
