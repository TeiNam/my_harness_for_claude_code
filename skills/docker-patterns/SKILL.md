---
name: docker-patterns
description: Use before giving or running docker compose down -v, docker volume rm, or docker system prune (they delete data), and when writing Dockerfiles or compose files. Covers the data-loss checks, the uv-based Python image, and compose settings that are easy to miss.
origin: harness
workloads: [cloud, devops]
---

# Docker Patterns

## Before deleting anything

Deleted volumes cannot be recovered. Before giving or running one of these commands: list what will go (`docker volume ls`, `docker compose config --volumes`, `docker system df`), offer a dump of anything worth keeping, say plainly that the deletion cannot be undone, and wait for the user to confirm. Do not hand over a one-line `down -v && up -d`, and do not add `-f`/`--force` to a prune.

| Command | What goes |
|---|---|
| `docker compose down` | Containers and networks. Named volumes stay |
| `docker compose down -v` | The above **and every named volume in the file** — database data included |
| `docker volume prune` | Unused anonymous volumes; with `-a`, unused named volumes too |
| `docker system prune` | Stopped containers, unused networks, dangling images, build cache. `-a` adds every unused image, `--volumes` adds anonymous volumes |

Try the narrower fix first: `docker compose up -d --force-recreate <service>`, or drop and recreate one database inside the running container.

## Python image (uv)

```dockerfile
# Look up the current stable tags before copying these
FROM python:3.14-slim AS builder
COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /uvx /bin/
WORKDIR /app
# Use the base image's Python; fail instead of downloading one the runner stage won't have
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=0
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project
COPY . .
RUN uv sync --locked --no-dev

FROM python:3.14-slim
WORKDIR /app
RUN useradd -r -u 1001 appuser
COPY --from=builder --chown=appuser /app /app
USER appuser
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

`requires-python` must accept the base image's version. Node images follow the same shape: `npm ci` in one stage, build, then copy only `dist` and production dependencies.

## Settings that are easy to miss

- **`"5432:5432"` listens on every interface**, and Docker's firewall rules bypass `ufw`. Local databases: `"127.0.0.1:5432:5432"`.
- **`postgres:18` and later moved the data directory.** Mount the volume at `/var/lib/postgresql`, not `/var/lib/postgresql/data`.
- **`depends_on` waits for start, not readiness.** Use `condition: service_healthy` with a `healthcheck`.
- **Bind-mounting the source over `/app` hides the image's `node_modules`.** Add an anonymous volume for `/app/node_modules`.
- **`ARG` and `ENV` values stay in the image.** Runtime secrets: a gitignored `env_file` or `secrets:`. Build secrets: `RUN --mount=type=secret`.
- Leave out the top-level `version:` key; it is obsolete.
- Hardening for anything exposed: non-root `USER`, `cap_drop: [ALL]`, `security_opt: [no-new-privileges:true]`, `read_only: true` with `tmpfs: [/tmp]`.
