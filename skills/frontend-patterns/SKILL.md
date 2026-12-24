---
name: frontend-patterns
description: >
  React + TypeScript defaults and review checks: which tool holds which state,
  forms, styling, naming, effects that should not exist, and the accessibility
  gaps reviews keep missing. Use when designing, writing, or reviewing React
  components and hooks — useState, useEffect, Context, Zustand, TanStack Query,
  React Hook Form, Zod, Suspense, error boundary, ARIA, focus, keyboard.
origin: harness (restructured)
workloads: [frontend]
---

# Frontend Patterns (React + TypeScript)

`rules/web/` and `rules/typescript/` load with the files and cover types, composition and state categories. This page has the owner's choices and what a review looks for.

## Defaults

- **State**: local first → lift when shared → Context for rarely changing, cross-tree values → Zustand for app state. No Redux unless the project already has it.
- **Server data lives in TanStack Query** (or the framework's loader), never copied into `useState` or a store.
- **Shareable state lives in the URL**: filters, sort, page, tab, search.
- **Forms**: React Hook Form with a Zod schema. The same schema types the submit handler.
- **Styling**: whatever the project uses — Tailwind, CSS Modules, vanilla-extract. No runtime CSS-in-JS in new projects.
- **Types**: `strict: true`; `unknown` and narrow instead of `any`.

## Naming

- Component file and export: `PascalCase.tsx`. Props type: `<Component>Props`.
- Hook: `useThing.ts`. Handler: `handleX` where defined, `onX` as a prop.
- Booleans: `isX` / `hasX` / `shouldX` / `canX`.

## Review checks

- **An effect that computes state from props or state** should be a plain expression during render.
- **An effect that answers an event** (submit, click) belongs in the handler.
- **A fetch in an effect** needs cancellation and race handling — use the query library instead.
- **Manual memoization**: if React Compiler is on (`babel-plugin-react-compiler` in the build config), don't add `useMemo`, `useCallback` or `memo` by hand. If it's off, add them for a measured problem only.
- **`key={index}`** on a list that can reorder, filter or insert keeps the wrong row's state.
- **A Context value built inline** re-renders every consumer on each parent render.
- **Optimistic update without rollback**: snapshot, apply, restore on error, and show the error.
- **An error boundary** does not catch errors in event handlers or async code. Those need their own handling.
- **Every route or panel that loads data** has loading, empty and error states.

## Accessibility gaps that tests don't show

- A `div` or `span` with `onClick`: use `button` or `a`.
- An icon-only button without `aria-label`; an input whose only label is the placeholder.
- A dialog must move focus in, keep it inside, close on Escape, and return focus to the trigger. `<dialog>` with `showModal()` does most of this.
- An error message tied to its field with `aria-describedby`, plus `aria-invalid`.
- Status that changes without a page load goes in a live region that is already in the DOM.
- Motion respects `prefers-reduced-motion`.

Related: `vite-patterns` (build), `frontend-design` and `emil:emil-design-eng` (visual direction and polish), `emil:animate` (motion), `a11y-architect` agent (WCAG audit).
