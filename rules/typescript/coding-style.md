---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---
# TypeScript

- Exported functions declare parameter and return types; let locals infer.
- No `any`. Take outside data as `unknown`, parse it with a Zod schema at the boundary, and infer the type from the schema.
- String literal unions over `enum`.
- State with variants is a discriminated union (`{ kind: 'loading' } | { kind: 'ready'; data: T }`), never booleans and optional fields that can contradict each other.
- A `switch` over a union ends with `default: { const _exhaustive: never = x; return _exhaustive; }`, so a new variant fails to compile.
- Two IDs or units that share a primitive type get a brand: `string & { readonly __brand: 'UserId' }`, created only by the function that validates it.
- `satisfies` checks a literal without widening it. `as` and `!` come only after a runtime check; a type guard must test everything its type claims.
- React components have a named props type and no `React.FC`. Load the `frontend-patterns` skill before you write or review components.
- No `console.log` in code that ships; use the project's logger.
- End-to-end tests are Playwright: load the `e2e-testing` skill.
