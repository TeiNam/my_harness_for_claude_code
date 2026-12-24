---
name: redis-patterns
description: Use before running FLUSHALL, FLUSHDB, or bulk DEL/UNLINK on any Redis instance, and when designing Redis locks, rate limits, streams, or cache invalidation.
origin: harness
workloads: [python-backend, nodejs]
---

# Redis Patterns

## Safety

Do not run `FLUSHALL`, `FLUSHDB`, or bulk `DEL`/`UNLINK` against a shared or production instance yourself. Show the scoped command and run it only after the user approves.

1. **Find out what else lives there.** Sessions, locks and queues often share the instance with the cache: `INFO keyspace`, then `redis-cli --scan --pattern '*' | head -100`. Never `KEYS *` on a live server.
2. **Count what the pattern matches**: `redis-cli --scan --pattern 'cache:product:*' | wc -l`.
3. **Show the scoped delete and wait for a yes** — on a shared instance, from the team too:
   `redis-cli --scan --pattern 'cache:product:*' | xargs -r -n 500 redis-cli unlink`
4. Offer the option that deletes nothing: change the key prefix (`v2:cache:…`) and let TTL expire the old keys.

## Traps

- **A lock with a TTL is not mutual exclusion.** Work that outlives the TTL overlaps with the next holder, however long the TTL is. Guard the write itself with a database unique constraint or a fencing token, and treat the lock as an optimization.
- **Release a lock by comparing the token and deleting atomically.** redis-py's `r.lock(name, timeout=…)` does this. `redlock-py` has had no release since 2016 — don't add it.
- **`INCR` and `EXPIRE` as two calls** leave a counter that never expires if the process dies between them. Use `MULTI` or a script.
- **Streams deliver at least once.** Make the handler idempotent, reclaim entries from dead consumers with `XAUTOCLAIM`, and swallow only `BUSYGROUP` from `XGROUP CREATE`.
- **Pub/Sub drops messages** while a subscriber is away. If a loss matters, use a stream.
- **Cluster mode**: multi-key commands, `MULTI` and scripts need all keys in one slot — `{user:1}:cart`, `{user:1}:profile`.
- **An in-process lock stops a cache stampede in one process only.** Across workers, use a short Redis lock or add jitter to TTLs.
- **Eviction policy is per instance**: `allkeys-lru`/`allkeys-lfu` for a cache, `noeviction` for queues, locks and sessions. Don't put both on one instance.
- Every cache key gets a TTL.

On AWS, new ElastiCache clusters default well to **Valkey**: same protocol and clients, 20% cheaper per node than Redis OSS and 33% cheaper on serverless.
