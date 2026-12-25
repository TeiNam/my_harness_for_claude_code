---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---
# TypeScript

- Exported functions declare parameter and return types; let locals infer.
- No `any`. Take outside data as `unknown`, parse it with a Zod schema at the boundary, and infer the type from the schema.
- String literal unions over `enum`.
- React components have a named props type and no `React.FC`. Load the `frontend-patterns` skill before you write or review components.
- No `console.log` in code that ships; use the project's logger.
- End-to-end tests are Playwright: load the `e2e-testing` skill.
