---
paths:
  - "**/*.rs"
  - "**/Cargo.toml"
---
# Rust

- Load the `rust-patterns` skill before you design types, traits, errors, or async code: it has this harness's defaults and the mistakes the compiler accepts.
- Before a commit: `cargo fmt`, `cargo clippy --all-targets -- -D warnings`, `cargo test`.
- No `unwrap()` or `expect()` outside tests; propagate with `?` and add context.
- Every `unsafe` block has a `// SAFETY:` comment that states the invariant it relies on.
- Functions borrow by default: `&str` over `String`, `&[T]` over `Vec<T>`.
