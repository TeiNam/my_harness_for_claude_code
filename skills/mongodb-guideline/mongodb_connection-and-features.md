# Connection Management and MongoDB Features

## Contents

- Async Connection Pool (Python)
- Node.js Native Driver (Async)
- Application Layer Schema Validation
- Transaction Management
- Change Streams (Real-Time Change Detection)
- Aggregation Pipeline Helpers
- MongoDB-Specific Features
- Runtime Checks and Diagnostics
- Performance Checklist

## Async Connection Pool (Python)

> New code should use **PyMongo Async (`AsyncMongoClient`)**. motor is
> deprecated as of 2026-05, with official recommendation to migrate to PyMongo Async. Pooling
> semantics are identical (`maxPoolSize` default 100, `minPoolSize` default 0).

```python
from pymongo import AsyncMongoClient

# Create once at app startup (singleton)
client = AsyncMongoClient(
    "mongodb://app:password@localhost:27017/myapp",
    maxPoolSize=10,
    minPoolSize=4,
    serverSelectionTimeoutMS=5000,
    socketTimeoutMS=30000,
    w="majority",
    readPreference="primaryPreferred"
)

db = client["myapp"]
```

> WARNING: Create only one client per process (prohibit per-request creation → pool exhaustion).
> For FastAPI, recommended to manage create/close in `lifespan` event.

```python
# FastAPI lifespan pattern
from contextlib import asynccontextmanager
from fastapi import FastAPI
from pymongo import AsyncMongoClient

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.mongo = AsyncMongoClient("mongodb://localhost:27017")
    app.state.db = app.state.mongo["myapp"]
    yield
    await app.state.mongo.close()

app = FastAPI(lifespan=lifespan)
```

> Legacy motor code (`from motor.motor_asyncio import AsyncIOMotorClient`) still
> works but migrate to PyMongo Async for new code and migrations.

## Node.js Native Driver (Async)

```javascript
import { MongoClient } from "mongodb";

// Singleton client
const client = new MongoClient("mongodb://localhost:27017", {
  maxPoolSize: 10,
  minPoolSize: 4,
  serverSelectionTimeoutMS: 5000,
  writeConcern: { w: "majority" },
  readPreference: "primaryPreferred",
});

await client.connect();
const db = client.db("myapp");

// Usage example
const user = await db.collection("users").findOne(
  { _id: new ObjectId(userId), is_active: true },
  { projection: { email: 1, created_at: 1 } }
);
```

## Application Layer Schema Validation

Using raw driver without ODM, so schema validation performed directly in app.

```python
# Python: Input validation with Pydantic
from pydantic import BaseModel, EmailStr
from datetime import UTC, datetime
from bson import ObjectId

class UserCreate(BaseModel):
    email: EmailStr
    display_name: str

def to_user_doc(data: UserCreate) -> dict:
    now = datetime.now(UTC)
    return {
        "email": data.email,
        "display_name": data.display_name,
        "is_active": True,
        "created_at": now,
        "updated_at": now
    }
```

```javascript
// Node.js: Input validation with Zod
import { z } from "zod";

const UserCreateSchema = z.object({
  email: z.string().email(),
  display_name: z.string().min(1).max(50),
});

function toUserDoc(data) {
  const now = new Date();
  return { ...data, is_active: true, created_at: now, updated_at: now };
}
```

## Transaction Management

Use a transaction only when a write spans multiple documents or collections and must be atomic — single-document writes are already atomic. Requires a replica set (4.0+) or sharded cluster (4.2+); standalone servers do not support transactions.

```python
# Multi-document transaction — callback API (with_transaction)
from datetime import UTC


class InsufficientCreditsError(Exception):
    pass


async def transfer_credits(from_user_id: ObjectId, to_user_id: ObjectId, amount: int):
    now = datetime.now(UTC)

    # 일시 오류면 드라이버가 이 콜백을 통째로 다시 실행한다 — DB 밖 부수효과(HTTP·메일 발송)는 넣지 않는다
    async def debit_then_credit(session):
        debited = await db.users.update_one(
            {"_id": from_user_id, "credits": {"$gte": amount}},
            {"$inc": {"credits": -amount}, "$set": {"updated_at": now}},
            session=session
        )
        # 잔액 부족(매칭 0건)이면 입금 전에 중단 — 예외가 트랜잭션을 롤백한다
        if debited.modified_count != 1:
            raise InsufficientCreditsError(from_user_id)
        await db.users.update_one(
            {"_id": to_user_id},
            {"$inc": {"credits": amount}, "$set": {"updated_at": now}},
            session=session
        )

    async with client.start_session() as session:
        # 커밋, TransientTransactionError·UnknownTransactionCommitResult 재시도는 드라이버가 맡는다
        await session.with_transaction(debit_then_credit)
```

- The **core API** (`session.start_transaction()`) does **not** retry: you must retry the whole transaction on `TransientTransactionError` and the commit on `UnknownTransactionCommitResult` yourself. Use it only when you need manual control.
- Individual writes inside a transaction are never retried, regardless of `retryWrites` — only the whole transaction is.
- Default runtime limit is 60s (`transactionLifetimeLimitSeconds`); longer transactions are aborted. Since MongoDB 6.2, `TransactionTooLargeForCache` (over 75% of cache) is not retried — split the work instead.
- A session is **not** safe for concurrent use — never share one across concurrent coroutines.

> WARNING: MongoDB transactions have high performance cost. Prohibit transaction use if resolvable with single-document atomic operations (`$set`, `$inc`, etc.).

## Change Streams (Real-Time Change Detection)

```python
# Real-time subscription to collection changes (requires replica set)
async def watch_chat_histories(user_id: ObjectId):
    pipeline = [{"$match": {"fullDocument.user_id": user_id}}]

    # PyMongo Async 의 watch() 는 코루틴: await 한 뒤 스트림 컨텍스트에 들어간다
    async with await db.chat_histories.watch(
        pipeline,
        full_document="updateLookup"
    ) as stream:
        async for change in stream:
            event_type = change["operationType"]  # insert / update / delete
            doc = change.get("fullDocument")
            yield event_type, doc
```

## Aggregation Pipeline Helpers

```python
# Reuse common pagination stage
def paginate(last_id: ObjectId = None, limit: int = 20) -> list:
    stages = []
    if last_id:
        stages.append({"$match": {"_id": {"$lt": last_id}}})
    stages += [
        {"$sort": {"_id": -1}},
        {"$limit": limit}
    ]
    return stages

# Usage example
pipeline = [
    {"$match": {"user_id": user_id, "is_active": True}},
    *paginate(last_id=last_id, limit=20)
]
```

## MongoDB-Specific Features

### Atomic Array Operations

```python
# Add element to array (prevent duplicates)
await db.users.update_one(
    {"_id": user_id},
    {"$addToSet": {"tags": "premium"}}
)

# Remove element from array
await db.users.update_one(
    {"_id": user_id},
    {"$pull": {"tags": "trial"}}
)

# Keep only last N elements of array (logs, etc.)
await db.users.update_one(
    {"_id": user_id},
    {"$push": {"recent_logins": {
        "$each": [datetime.now(UTC)],
        "$slice": -10  # Keep only recent 10
    }}}
)
```

### Conditional Update ($setOnInsert)

```python
# On upsert, set created_at only on first insert
await db.user_settings.update_one(
    {"user_id": user_id, "setting_key": key},
    {
        "$set": {"setting_value": value, "updated_at": datetime.now(UTC)},
        "$setOnInsert": {"created_at": datetime.now(UTC)}
    },
    upsert=True
)
```

### JSONB-equivalent: Dot Notation Query

```python
# Query nested field
await db.user_settings.find_one({
    "user_id": user_id,
    "setting_data.theme": "dark"
})

# Update nested field
await db.user_settings.update_one(
    {"user_id": user_id},
    {"$set": {"setting_data.theme": "light", "updated_at": datetime.now(UTC)}}
)
```

## Runtime Checks and Diagnostics

Check the server version before using version-gated features (`db.version()`, or `(await client.server_info())["version"]`): transactions need a replica set 4.0+ or sharded cluster 4.2+, `$lookup` on sharded collections 5.1+, time-series collections 5.0+.

```js
db.coll.find(query).explain("executionStats")  // winningPlan.stage: IXSCAN, not COLLSCAN; totalDocsExamined ≈ nReturned
db.currentOp({ "secs_running": { $gt: 5 } })   // long-running ops
db.coll.aggregate([{ $indexStats: {} }])        // unused indexes (drop them)
db.setProfilingLevel(1, { slowms: 100 })         // log queries > 100ms
```

- COLLSCAN on a hot path → missing or unused index. A rising `totalDocsExamined / nReturned` ratio → the index lost selectivity.
- Aggregation order: `$match` → `$sort` (index-backed) → `$project`/`$group` → `$lookup` last. After `$group`/`$project`/`$unwind` the documents are synthetic and `$sort` can no longer use an index. The optimizer reorders some stages, but author `$match` first rather than relying on it.
- `allowDiskUse: true` lets a large `$group`/`$sort` spill to disk — treat spilling as a signal to add an index or pre-aggregate.
- Requests block once `maxPoolSize` is reached; size the pool to real concurrency, not higher (idle sockets cost server memory).
- When writing a query or pipeline, name the index it relies on and the expected `explain` plan (IXSCAN). Flag any unbounded result set.

## Performance Checklist
- [ ] Connection pool configured (`maxPoolSize`, `minPoolSize`); one client per process, never per request
- [ ] Write concern `w: "majority"` verified
- [ ] Transactions used only when single-document operations cannot replace
- [ ] Confirmed no COLLSCAN with `explain()`
- [ ] `$match`, `$sort` in aggregation pipeline placed at front
- [ ] `$lookup` minimized — if needed, limit fields with `pipeline` sub-option
- [ ] Index usage statistics periodically checked (`$indexStats`)
- [ ] No unbounded `find()` on user-facing paths — always `limit`
- [ ] Keyset pagination (range on an indexed field, see `paginate()` above), not `skip()`
- [ ] No `$where` / JS evaluation — no index, injection risk
- [ ] Regex anchored (`/^foo/`) so it can use an index
