@AGENTS.md

# t2dim: project structure rules

Every feature the user asks for follows this structure. Do not invent a new layout for a new feature.

## Where things go

```
app/                 Routes only: page.tsx, layout.tsx, route handlers. No business logic, no data access.
  (auth)/            login and sign-up
  (dashboard)/       dashboard screens
  (studio)/          full-screen CV Studio
  api/               only for things that need HTTP (health check, webhooks). Not for the app's own data.
proxy.ts             optimistic redirect on the session cookie. Real checks live in lib/auth/dal.ts.

db/                  The only place that talks to Neon (Postgres). Server only.
  client.ts          Neon connection
  schema/<area>.ts   one file of tables per feature area
  migrations/        generated SQL, committed
features/<name>/     One folder per product area (see below)
components/          Shared UI only: ui/ (shadcn), dashboard/ (shell), auth/, logo, theme
hooks/               Shared React hooks
lib/                 Shared plumbing with no feature logic: auth/, env.ts, memory-store.ts, utils.ts
```

## Every feature has the same layout

```
features/<name>/
  schema.ts          zod schemas: the one definition of the data. Types come from here (z.infer).
  queries.ts         server only. Reads for the current user.
  actions.ts         'use server'. Every write: validate with schema.ts, check the user, write, revalidate.
  model/             pure logic: no React, no I/O (defaults, formatting, rules)
  state/             client state that calls actions.ts (stores, history, autosave)
  components/        screens and parts. Sub-folders per area, never a flat pile.
```

Rules:
- **Order of work for a new feature:** schema.ts, then db/schema/<name>.ts and a migration, then queries.ts and actions.ts, then model/, then state/, then components/, then the route in app/.
- **Routes stay thin.** A page loads data through `queries.ts` and renders components. Nothing else.
- **Data access only through `db/`**, only from `queries.ts` and `actions.ts`. Components never import `db/`.
- **Every query and action checks the user** with `verifySession` / `requirePermission` from `lib/auth/dal.ts` and filters rows by the user's id.
- **Validate on the server** with the feature's zod schema. Client validation is only a convenience.
- **A feature never imports another feature's `components/` or `state/`.** Share through `features/<other>/schema.ts`, `model/`, or move the shared part to `components/`, `hooks/` or `lib/`.
- **Shared code is promoted, not copied.** If a second feature needs something, move it to `components/`, `hooks/` or `lib/`.
- **One concern per file.** Split a component or action file before it grows past one screenful of unrelated logic.
- **Naming:** kebab-case files, one exported component per file named after the file, schemas `FooSchema`, types `Foo`, actions as verbs (`addApplication`).
- **Storage keys and names use `t2dim`**, never `jobhunting`.

## Current state (read this before touching data)

Neon is the target backend but is **not connected to the features yet**. Nothing is saved in the browser (no localStorage). Until Neon is connected, features keep their data in memory only, and a refresh clears it:
- `state/` stores use `createMemoryStore` from `lib/memory-store.ts`.
- Write the store's actions with the same names and arguments the server actions will have, so switching to `actions.ts` + Neon changes only the store, not the components.
- Do not add new code that calls `BACKEND_URL` or `lib/api/`. They belong to a backend that is not being built.
- When Neon is connected, move one feature at a time, tracker first.

Existing features (`tracker`, `profile`, `resume`) predate these rules. When touching them, move them toward this layout, but do not reorganise a feature unprompted.

## UI rules

- Dashboard screens use shadcn components (`components/ui`) and Tailwind, with the t2dim brand (navy `#14203A`, orange `#E2571E`, font Outfit).
- CV Studio keeps its own scoped CSS (`features/resume/styles/cv-studio.css`, everything under `.cv-studio`) because the page must print exactly as it looks. Studio chrome follows light and dark mode.
- Drag and drop uses Swapy through `hooks/use-swapy.ts`.

## Before finishing any change

- `npx tsc --noEmit` and `npx eslint .` must both pass.
- Say plainly if something was not tested in the browser.
- Do not commit unless asked.
