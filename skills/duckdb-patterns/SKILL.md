---
name: duckdb-patterns
description: >
  DuckDB usage for local analytics, parquet/csv/json ingestion, embedded OLAP
  in Python/Node, federated queries across files + Postgres + S3. Trigger:
  CREATE TABLE AS, read_parquet/read_csv_auto, ATTACH DATABASE, COPY,
  PIVOT/UNPIVOT, ASOF JOIN, list/struct/map types, httpfs/S3/Iceberg, Arrow
  zero-copy, polars/pandas DataFrame interop, EXPLAIN ANALYZE, threads /
  memory_limit / temp_directory tuning.
origin: custom
workloads: [python-data]
---

# DuckDB Patterns

Behavior below was run on DuckDB 2.0.1 (2026-12-25). SQL syntax is not covered here — write it, and check the docs for anything new.

## Safety: COPY overwrites

| Target | What happens to existing output |
|---|---|
| `COPY … TO 'one.parquet'` | **Replaced silently.** No option is needed |
| `COPY … TO 'dir' (PARTITION_BY …)` | Error if the directory is not empty |
| … with `OVERWRITE_OR_IGNORE` | Same-named files are replaced, the rest stays — old and new partitions mix |
| … with `OVERWRITE` | **Everything in the directory is deleted first** |

List the target first, and confirm with the user before writing over existing output.

## Traps

- **CSV types come from a sample.** A column that is whole numbers for the first ~20,000 rows becomes `BIGINT`, and a later `1.5` is **rounded to 2 with no error**. For money or measurements pass `types={'amount': 'DECIMAL(18,2)'}`, or `sample_size=-1` to scan the whole file.
- **One process owns a database file.** While a process has it open for writing, every other process fails with `Could not set lock on file` — read-only connections too. Several readers work only when all of them open it with `read_only=True`. To share live data, export parquet.
- **S3 credentials**: use a secret with the credential chain. Don't put keys in SQL with `SET s3_secret_access_key`; `load_aws_credentials()` was removed.

  ```sql
  INSTALL aws; LOAD aws;
  CREATE SECRET (TYPE s3, PROVIDER credential_chain, REGION 'ap-northeast-2');
  ```
- **2.x: an `execute()` result that was not read to the end blocks `con.sql()` and `con.table()`** on the same connection (`ResourceInUseException`). Even `con.execute("SELECT count(*) …").fetchone()` does it. Read with `fetchall()`, or run the other query on `con.cursor()`.
- **2.x: a relation runs its query again on every read.** Keep the rows (`rows = con.sql(q).fetchall()`), not the relation. `relation.fetchone()` is gone.
- Streaming a result larger than memory: `con.sql(q).to_arrow_reader(10_000)` (`fetch_record_batch()` is deprecated).
- **Node**: `@duckdb/node-api`. The old `duckdb` package and its wrappers stopped at 1.4.
- Attach Postgres with `READ_ONLY` unless the task is to write to it.

## Tuning

- `memory_limit` defaults to 80% of RAM and `threads` to the core count. Lower both when something else runs on the machine (`SET memory_limit = '8GB'; SET threads = 4;`).
- Spill goes to `temp_directory`. In memory-only sessions that is `.tmp` in the current directory — set it to a disk with room before a large sort or join.
- `SET preserve_insertion_order = false` lowers memory for large exports when row order doesn't matter.
- Convert anything queried twice to parquet. Filter on partition columns so whole files are skipped.
- `EXPLAIN ANALYZE` before changing a query for speed.

Setup: `uv add duckdb` in a project, `uv run --no-project --with duckdb python …` for a one-off, `brew install duckdb` for the CLI. Choosing between pandas, polars and DuckDB: `python-data-analysis`.
