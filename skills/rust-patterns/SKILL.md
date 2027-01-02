---
name: rust-patterns
description: >
  Rust defaults and the design mistakes the compiler accepts: error strategy
  (thiserror/anyhow), unwrap policy, enum vs dyn Trait vs typestate, lock guards
  across await, broadcast lag, overflow in release builds. Use when writing,
  reviewing, or refactoring Rust — Cargo.toml, clippy, tokio, async, trait,
  generic, lifetime, unsafe, FFI — and when reviewing AI-generated Rust.
origin: harness (restructured)
workloads: [rust]
---

# Rust Patterns

`rules/rust/` loads with any `.rs` file and holds the one-line defaults. This page has the choices behind them, and what a review must catch because the compiler won't.

## Defaults

- Edition 2024. Pin the toolchain in `rust-toolchain.toml` and set `rust-version`.
- Libraries define errors with `thiserror`; applications use `anyhow` with `.context(…)`. No `Box<dyn Error>` in a public API.
- Deny the lints that are off by default, and let tests keep `unwrap`:

  ```rust
  #![deny(clippy::unwrap_used, clippy::expect_used, clippy::undocumented_unsafe_blocks)]
  ```
  ```toml
  # clippy.toml
  allow-unwrap-in-tests = true
  allow-expect-in-tests = true
  ```
- tokio for I/O, rayon for CPU work, `spawn_blocking` for a sync library inside async code.
- Builder methods are nouns (`max_connections`), newtypes say what they are (`UserId`, never `Wrapper`).

## Compiles, passes tests, still wrong

| Smell | What happens | Instead |
|---|---|---|
| `Box<dyn Trait>` + factory for a fixed list of implementations | Indirection nobody needs | One `enum` and one `match` |
| Trait with one implementation, generic with one instantiation | Speculative abstraction | The concrete type until a second case exists. Ask what change the trait protects against |
| Status as a string, IDs as bare integers | Typos and swapped arguments compile | `enum` for state, newtype for IDs |
| `Rc<RefCell<T>>` as the default | Borrow panics at runtime, reference cycles | One owner and `&mut`, or messages over a channel |
| `impl Deref` on a domain type to "inherit" | Unclear which type owns a method | Delegate the few methods you need |
| `_ =>` on a business enum | A new variant is silently ignored | List every variant |
| `let _ = fallible();` | The error is lost | Handle it, or say in a comment why dropping is safe |
| Relying on overflow panics | Debug panics; **release wraps** (`250u8 + 10` is `4`) | `checked_*` / `saturating_*`, or `overflow-checks = true` in the release profile |
| `while let Ok(x) = rx.recv().await` on `tokio::sync::broadcast` | The first `Lagged` ends the subscription for good | Match `Lagged` (log, continue) and `Closed` (stop) separately |
| `std::sync::MutexGuard` held across `.await` | Deadlock, or the future isn't `Send` | Await first, then lock; `tokio::sync::Mutex` only if the await must be inside |
| `std::fs`, `thread::sleep`, `reqwest::blocking` in async code | Stalls every task on that worker | tokio equivalents or `spawn_blocking` |
| `select!` in a loop over a future that isn't cancel-safe | Data read so far is dropped when the other branch wins | Create the future outside the loop and poll `&mut fut` |
| A crate for something `std` covers | Build time and audit surface | Check `std`, then `cargo tree --duplicates` |

## enum, trait object, or typestate

| The situation | Use |
|---|---|
| Only this crate adds implementations | `enum` |
| Other crates or tests supply their own | trait — generic when hot, `dyn` for mixed collections |
| Order of calls is known where the code is written (connect → auth → query) | typestate |
| State comes from a database row or a message | `enum`, never typestate |

`#[non_exhaustive]` fits public error enums. Leave it off a state machine that callers must handle fully.

## Checks

```bash
cargo fmt --check && cargo clippy --all-targets --all-features -- -D warnings && cargo test
cargo +nightly miri test     # when unsafe code changed
cargo llvm-cov               # lines no test runs: test the ones whose failure would matter
```

Time in tests: `tokio::time::pause()` instead of `sleep`. Parsers and encoders: a `proptest` round trip finds what examples miss.
