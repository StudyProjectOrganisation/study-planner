---

name: client-page-guide
description: Guide creation and organization of pages in app/client using route-local sections, repeated-item components, HTTP and TanStack Query hooks, and Zod schemas. Use when creating or restructuring a frontend page, route, or its page-specific logic in the client app.
---

# Client Page Guide

Follow this workflow whenever creating or restructuring a page in `app/client`.

## Inspect before creating

1. Inspect the existing route folders under `app/client/src/app` and identify the route matching the requested page.
2. Read `app/client/AGENTS.md` and the relevant installed Next.js guide under `app/client/node_modules/next/dist/docs/` before changing Next.js code. This project’s Next.js version can differ from familiar conventions.
3. Inspect `app/client/src/library`, `app/client/src/config`, and `app/client/package.json` before adding utilities, environment access, or dependencies.
4. Search the client source for existing components, hooks, and schemas that already solve the need. Reuse them rather than adding duplicates.
5. There is currently no shared `app/client/src/components` directory. Do not create one automatically; check again when working and only add shared components in an appropriate location when the task requires them.
6. Check whether Zod is already available in `app/client/package.json` before importing it. Do not add a dependency unless the task calls for it and the project’s dependency workflow allows it.

## Route structure

Create or use the route folder named for the page under `app/client/src/app`. Keep page-specific implementation files inside that route folder. Organize it as needed:

```text
src/app/<route>/
  page.tsx
  _sections/
    <section>.tsx
  _components/
    <repeated-item>.tsx
  _hooks/
    <feature>/
      hook.ts
      hook-client.ts
  _schema/
    <feature>.ts
```

Only create subfolders that the page needs. Do not add empty folders or split a small, clear page into unnecessary files.

- `page.tsx` composes the route’s sections and owns route-level composition; keep substantial section markup and behavior in the corresponding route-local files.
- `_sections/` contains substantial page sections, each in a focused component file. Keep sections local to the route unless there is a demonstrated need to share them.
- `_components/` contains page-local components repeated in a list or array `.map()` rendering. Keep repeated-row/item rendering out of the page composition. Reuse an existing shared component if one already fits.
- `_hooks/` contains page-specific data hooks. Use the two hook entry-file conventions below; do not mix their responsibilities.
- `_schema/` contains page-specific Zod schemas and validation definitions. Reuse an existing schema if it already covers the need.

## Hook conventions

- `hook.ts` is only for the feature’s HTTP fetching/request logic. Reuse the configured Axios client from `app/client/src/library/axios.ts`; do not create another Axios instance or call `fetch`/Axios independently when an existing library helper already covers the request.
- `hook-client.ts` is only for TanStack React Query integration, such as `useQuery` and `useMutation`. It may call the HTTP logic from `hook.ts`; keep query keys and React Query behavior here.
- Keep browser-only hooks/components client-side with the required Next.js client boundary. Do not add a client directive to server-only code.
- Keep unrelated state, presentation, and validation out of these request/query hook files. Put logic in the correct layer and test behavior rather than rendering the whole page.

## Project references

- `app/client/src/library/`: shared client integrations and reusable utilities. Inspect before adding another provider, API client, or library wrapper.
- `app/client/src/config/`: centralized frontend environment configuration. Use this instead of direct `process.env` reads in feature code.
- `app/client/package.json`: authoritative list of installed dependencies and scripts. Check it before using or installing a package.
- Shared components: search for an existing shared component before adding a page-local one. No shared components directory exists currently; do not create one just as part of this guide.

## Validation

- Run the client test script for logic and hook tests. Do not use it as a substitute for Storybook’s visual/component workflows.
- Run the frontend production build after page or route changes.
- Run the repository Biome CI check and distinguish existing warnings from findings introduced by the new files.
