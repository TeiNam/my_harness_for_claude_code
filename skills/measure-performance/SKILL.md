---
name: measure-performance
description: "Use when measuring, comparing, or improving speed, latency, throughput, memory, or RTF, and before a performance number goes into a PR, README, or report. 트리거: \"벤치마크\", \"얼마나 빨라졌어\", \"어느 쪽이 빨라\", \"성능 개선\", \"느려\", \"병목\", \"프로파일\"."
origin: harness
workloads: [core]
---

# Measure Performance

A number is worth reporting when someone else can rerun it, when you know what limits it, and when you know how much it moves between runs.

## Compare

1. **Make both sides do the same work.** Same input, versions, build profile, batching or transaction settings, and cache state. Compare the outputs themselves, not only the row count. When speed can cost quality, measure the quality too: WER next to RTF, recall next to search latency.
2. **Alternate the sides and watch the machine.** One side after the other lets warm-up, heat, and other processes favor one of them. Other agents and builds on this machine count as load.

   ```bash
   node ${CLAUDE_SKILL_DIR}/scripts/ab.js "python3 old.py" "python3 new.py"          # wall time
   node ${CLAUDE_SKILL_DIR}/scripts/ab.js --value "python3 rtf.py a" "python3 rtf.py b"   # last number each command prints
   ```

   It discards one warm-up run, alternates 7 runs per side, and prints the median, range, failures, and load. If a command runs for less than about 200 ms, process start dominates: time inside the program and use `--value`. If it warns about load, wait and measure again.
3. **Find the limiter with a profile**, in a run whose time you don't report. Reading the code gives a guess, not a limiter.

   | Target | Command |
   |---|---|
   | Python | `python3 -m cProfile -s tottime app.py` (the `profiling.sampling` module needs `sudo` on macOS) |
   | Node | `node --cpu-prof app.js`, then sum `timeDeltas` per node in the `.cpuprofile` |
   | Rust, C, any running process on macOS | `sample <pid> 5 -file out.txt`; build release with `debug = "line-tables-only"` |
   | DuckDB, Postgres | `EXPLAIN ANALYZE` |
   | I/O | Time the same read or request without the processing |

## Report

Use these six lines, in the PR, README, or reply. Write `모름` where you have no evidence.

```
판정: 빨라짐 | 느려짐 | 차이 없음 | 판단 불가
수치: 중앙값 A → B (단위), 범위 A / 범위 B, 각 N회 교차 실행
병목: 시간을 가장 많이 쓰는 곳과 비율 (프로파일)
조건: 입력 크기, 기기, 런타임 버전, 측정 전 부하
체감: 사용자가 기다리는 전체 시간에서 이 구간의 비율
재현: 명령 한 줄
```

Overlapping ranges mean `차이 없음`. Use `판단 불가` when a run failed, when the two sides ran under different settings, or when the outputs differ.

## Improve a number step by step

1. **Fix the goal first**: the metric, which direction is better, the target, and the tests that must stay green. "30% faster" can mean 30% less time or 30% more throughput; say which one you use.
2. **Freeze the measuring command.** Check that it tells a known slow case from a fast one, then don't edit it until the work is done. A change to the ruler looks like a gain.
3. **Pick one cause from the profile**, and try the cheapest kind of fix first: don't do the work → do it once → do it less often → do it later → do it concurrently → make it cheaper.
4. **Change one thing, compare with the last kept version, and run the tests.** Keep it when the ranges don't overlap and the tests pass, and commit it alone. Otherwise undo all of it: a change that "might help" makes the next measurement unreadable.
5. **Log every attempt** in a file outside git: idea, before, after, kept or undone. Read it before the next idea.
6. **Stop** at the target, or when three ideas in a row change nothing: profile again, and if the limiter is outside your code, report that.
