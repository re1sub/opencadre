# OpenCadre - Agent Guidelines

## Project Overview

OpenCadre is a Solid.js workspace app (kanban, markdown, tables) with Supabase
auth. Stack: Solid 1.9, @solidjs/router, Supabase, Web Awesome (`wa-*`)
web components, Vanilla Extract CSS (`*.css.ts`), TipTap, @simple-table/solid,
@dnd-kit/solid, Biome (format/lint), pnpm.

## Commands

- `pnpm typecheck` - TypeScript check (run after every change)
- `pnpm build` - Vite production build (final verification)
- `pnpm dev` - local dev server
- Formatting is done by Biome; Zed runs `biome check --write --unsafe` on save

## Code Structure

- Feature-based layout: all code lives in `src/features/<feature>/`
  (`auth`, `comments`, `home`, `kanban`, `markdown`, `table`, `tags`, `ui`,
  `workspace`)
- Each feature: `components/`, `hooks/`, `constants/`, `types.ts`
- Shared app shell: `src/App.tsx`, `src/routes.tsx`, `src/index.tsx`,
  `src/theme/`, `src/styles/`, `src/utils/`
- Kanban tags and comments live in their own features (`tags`, `comments`)
  rather than under `kanban`; `Card.tagIds` is `string[]` and
  `Comment.parentId` references the owning entity (e.g. a card id)

## Reuse Existing Patterns

- Before writing new logic, hooks, utilities, or data access, check the codebase (`src/utils/`, `src/features/*/hooks/`, existing components) for an established approach
- Reuse existing abstractions (for example, `useLocalStorage` rather than raw `localStorage` inside a component) and only introduce a new pattern when none exists or it doesn't fit

## Code Reuse & Centralization (IMPORTANT)

- Minimize code duplication: avoid copying or reimplementing logic, constants, types, or patterns across components and features.
- Before adding new code, look for existing implementations that can be reused or extended.
- Proactively propose centralized solutions when logic is shared or likely to be reused:
  - **Hooks (`hooks/`)**: shared stateful logic, lifecycle management, subscriptions, and reusable behavior.
  - **Constants (`constants/`)**: shared configuration, labels, default values, enums, mappings, and static metadata.
  - **Utilities (`src/utils/`)**: generic, stateless helper functions.
  - **Types (`types.ts`)**: shared interfaces, type definitions, and domain models.
  - **Shared components**: reusable UI patterns rather than duplicated markup and behavior.
- Keep a single source of truth for shared logic and configuration.
- Avoid premature abstraction: don't create generic helpers or abstractions for one-off code without a clear reuse benefit.
- When duplication exists, prefer refactoring toward a centralized implementation rather than introducing another copy.
- When a centralized abstraction could improve maintainability, suggest the approach before implementing it.
- Keep abstractions appropriately scoped: feature-specific logic belongs within its feature; genuinely cross-feature logic belongs in shared locations.
- Prefer extending existing hooks, utilities, and constants over creating near-duplicates with slightly different APIs.

## Communication (IMPORTANT)

- Keep comments, explanations, and responses minimal.
- Include only necessary and relevant information.
- Avoid redundant comments, obvious explanations, and unnecessary documentation.
- In code, add comments only when they clarify non-obvious logic, decisions, or edge cases.
- Prefer concise, self-explanatory code over explanatory comments.
- Do not add comments that simply restate what the code does.

## Component Convention (IMPORTANT)

- Write components as: `const Component = (props) => { ... };` then
  `export default Component;`
- NEVER use `export function Component` or `export const Component = ...`
  for components
- Default exports are required so `lazy(() => import(...))` works
- Non-component exports (hooks, constants, context hooks) stay named:
  `export function useAuth()`, `export const PAGE_KIND_META`
- Web Awesome components should never be self closing, always use `<wa-icon></wa-icon>` style

## Lazy Imports

- Only lazy-load what makes sense: heavy, conditionally-rendered pages
  (page kinds in `PageView`, route-level components)
- Example: `const MarkdownEditor = lazy(() => import("#/features/markdown/MarkdownEditor"));`
- Do NOT lazy-load small shared primitives or dialogs
  (`EditableText`, `DeleteButton`, `ConfirmDialog`, `CardDialog`, ...)

## Path Aliases

- `#/*` -> `src/*`, plus `#styles/*`, `#theme/*`, `#assets/*`
- Cross-feature imports use `#/features/<feature>/...`

## Styling

- Vanilla Extract: styles live in `*.css.ts` next to the component
- Prefer CSS variables from Web Awesome (`var(--wa-color-*)`, `var(--wa-space-*)`,
  `var(--wa-font-size-*)`)
- If a style is dynamic, or there's only one or two styles – inline styles can be used, otherwise either create a `*.css.ts` file or use an already existing one that is appropriate with Vanilla Extract
- Inline style key should NOT be camelCase. e.g.

```tsx
<div style={{ "background-color": "var(--wa-color-brand)" }}</div>

```

NOT

```tsx
<div style={{ backgroundColor: "var(--wa-color-brand)"}}</div>

```

## Kanban / dnd-kit

- Board uses sortable groups with `group: BOARD_ID` for columns
- Cards are sortables with `type: "card"`, `accept: ["card"]`,
  `collisionPriority: 2`
- Empty-column drop: each column has an extra droppable
  `id: ${column.id}-cards-droppable`, `type: "column-droppable"`,
  `accept: ["card"]`, `collisionPriority: 0`

## Git / Commits

- Follow Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`)
- Prefer several small logical commits over one large one
  (e.g. deps / feature / refactor split)
- Only commit or push when explicitly asked

## Verification

- After changes: run `pnpm typecheck`, then `pnpm build`
- Keep every intermediate commit buildable where practical
