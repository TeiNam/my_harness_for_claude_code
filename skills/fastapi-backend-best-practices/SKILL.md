---
name: fastapi-backend-best-practices
description: >
  FastAPI backend defaults: feature-folder layout, auth and OpenAPI discipline at
  the router with contract tests, library choices, and traps on current versions.
  Use when creating, extending, reviewing, or testing a FastAPI project. Trigger:
  FastAPI, Pydantic, APIRouter, Depends, Security, OAuth2, JWT, lifespan, uvicorn,
  structlog, pytest-asyncio, async API server, backend API.
metadata:
  author: tei
  version: "3.0.0"
origin: harness
workloads: [python-backend]
---

# FastAPI Backend

`rules/python/fastapi.md` loads with the code and covers the basics (thin routers, no blocking calls in async routes, separate schemas). This page has the layout, the auth and docs discipline, library choices, and traps. Behavior was run on FastAPI 0.168 and pytest-asyncio 1.5 (2026-12-25).

## Layout — one folder per feature

```
src/
  main.py        create_app(); lifespan opens and closes pools
  config.py      pydantic-settings
  core/          security.py · logging.py · openapi.py
  shared/        cache, pagination, middleware
  orders/        router.py · service.py · repository.py · schemas.py · exceptions.py
tests/
  orders/ …      test_openapi_contract.py
```

- **Router**: HTTP only. **Service**: rules; raises domain exceptions. **Repository**: the only place that knows the database.
- Domain exceptions become HTTP responses in one `exception_handler`, not in a `try` in every route.
- Start with router + service + repository. Add CQRS, events or a saga only when a named requirement needs it.
- Paths in `kebab-case`; schemas as `{Entity}{Action}` (`OrderCreate`, `OrderResponse`).
- Database mechanics come from the database skills (`easy-rdbms`, `mongodb-guideline`, `dynamodb-guideline`); the image from `docker-patterns`.

## Auth and docs go in with the router

"나중에" 로 미루면 빠진다. 라우터를 선언할 때 함께 적는다.

```python
router = APIRouter(
    prefix="/orders",
    tags=["Orders"],                            # 그룹은 라우터가 정한다 — 라우트에서 반복하지 않는다
    dependencies=[Security(get_current_user)],  # 나중에 추가된 라우트도 자동으로 보호된다
    responses={401: {"model": ErrorResponse, "description": "인증 필요"}},
)

@router.post("", status_code=201, summary="주문 생성", operation_id="createOrder")
async def create_order(payload: OrderCreate, service: OrderServiceDep) -> OrderResponse: ...
```

- **Lock by default, open by exception** (`/auth/login`, `/health`). Auth on single routes leaves the next route open.
- **`Depends` and `Security` both run the check and both appear in the spec.** Use `Security` for auth: it can declare `scopes=[…]` and shows intent. A route protected with `Depends` is not a vulnerability.
- `OAuth2PasswordBearer(tokenUrl=…)` must be the real login path, or Swagger's Authorize button fails.
- **Write `summary` yourself.** Left out, FastAPI fills in the function name ("Create Order").
- Tags are plural nouns, defined with a description in `openapi_tags`; that order is the display order.
- `operation_id` on public APIs — generated client method names come from it. Internal routes: `include_in_schema=False`.
- **Hiding the docs in production needs `openapi_url=None`.** With only `docs_url=None`, `/openapi.json` still answers 200.

### Contract test

Discipline that lives only in a document gets skipped. This fails CI when a route has no summary of its own, an undeclared tag, or no auth:

```python
# tests/test_openapi_contract.py
import re

from src.main import app

PUBLIC = {("/api/v1/auth/login", "post")}  # 무인증 허용 목록 — 늘리려면 여기에 적어야 한다


def operations():
    return [(p, m, op) for p, ms in app.openapi()["paths"].items() for m, op in ms.items()]


def squash(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", text.lower())


def test_every_route_has_own_summary_and_declared_tag():
    declared = {t["name"] for t in app.openapi().get("tags", [])}
    bad = []
    for path, method, op in operations():
        # summary 를 비우면 FastAPI 가 함수명으로 채운다 — operationId 와 비교해 그것도 잡는다
        name = squash(op["summary"])
        auto = bool(name) and squash(op["operationId"]).startswith(name)
        if auto or not op.get("tags") or set(op["tags"]) - declared:
            bad.append(f"{method.upper()} {path}")
    assert not bad, bad


def test_non_public_routes_require_auth():
    opened = [f"{m.upper()} {p}" for p, m, op in operations() if (p, m) not in PUBLIC and not op.get("security")]
    assert not opened, opened
```

Read the spec, not `app.routes`: included routers are no longer flattened there, so their routes would be missed.

## Library choices

| Need | Use | Note |
|---|---|---|
| Settings | `pydantic-settings`, one `Settings` behind `lru_cache` | Fails at startup when a value is missing |
| Logging | `structlog` | JSON in production, console in development; bind `request_id` with contextvars |
| JWT | `PyJWT` | Pass `algorithms=[…]` explicitly; check `exp`, `iss`, `aud` |
| Password hash | `pwdlib[argon2]` | |
| HTTP client | `httpx2` | Pydantic's continuation of `httpx`; Starlette's test client now asks for it. One client from `lifespan`, with timeouts |
| Redis | `redis.asyncio` | |
| MongoDB | `pymongo` `AsyncMongoClient` | `motor` is deprecated |
| Work that must survive a restart | `saq`, `taskiq` or Celery | `arq` is in maintenance-only mode |
| Streaming events | `fastapi.sse.EventSourceResponse` | Built in |

## Traps

- **Add `CORSMiddleware` last.** The last one added is outermost; added first, a 401 from another middleware has no CORS headers and the browser hides the real error.
- **`lifespan` runs once per worker.** Pool size × workers × replicas must stay under the database's connection limit.
- **Uvicorn workers ≈ the container's CPU limit.** `cores × 2 + 1` is gunicorn's rule for sync workers, and `cpu_count()` sees the host.
- **`BackgroundTasks` run in the same process after the response.** A restart loses them and a failure reaches only the log.
- A sync library belongs in a `def` route (it runs in a thread pool) or `asyncio.to_thread`, not in `async def`.

## Testing

- `asyncio_mode = "auto"` and `asyncio_default_fixture_loop_scope = "function"` in the pytest config; leaving the second unset warns.
- pytest-asyncio 1.x has no `event_loop` fixture. To share a connection: `@pytest_asyncio.fixture(scope="session", loop_scope="session")`, and mark the tests with the same `loop_scope`.
- Async client: `httpx2.AsyncClient(transport=httpx2.ASGITransport(app=app), base_url="http://test")`.
- **Neither `ASGITransport` nor a bare `TestClient(app)` runs `lifespan`.** Use `with TestClient(app) as client:` when startup matters.
