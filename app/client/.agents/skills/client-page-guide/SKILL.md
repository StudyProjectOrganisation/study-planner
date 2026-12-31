---

name: client-page-guide
description: Guide creation and organization of pages in app/client using route-local sections, repeated-item components, HTTP and TanStack Query hooks, Zod schemas, and Storybook UI tests. Use when creating or restructuring a frontend page, route, or its page-specific logic in the client app, including adding/updating the page's Storybook story.
---

# Client Page Guide

Follow this workflow whenever creating or restructuring a page in `app/client`.

## Inspect before creating

1. Inspect the existing route folders under `app/client/src/app` and identify the route matching the requested page.
2. Read `app/client/AGENTS.md` and the relevant installed Next.js guide under `app/client/node_modules/next/dist/docs/` before changing Next.js code. This project’s Next.js version can differ from familiar conventions.
3. Inspect `app/client/src/library`, `app/client/src/config`, and `app/client/package.json` before adding utilities, environment access, or dependencies.
4. Search the client source (including `app/client/stories` for existing Storybook stories) for existing components, hooks, and schemas that already solve the need. Reuse them rather than adding duplicates.
5. Shared components live in `app/client/src/components` (`ui/`, `layout/`). Search there before adding a page-local component; only add new shared components in an appropriate location when the task requires them.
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
- Keep unrelated state, presentation, and validation out of these request/query hook files. Put logic in the correct layer and test hook behavior with Vitest; page-level rendering and interaction are covered by the Storybook play tests described below.

## Project references

- `app/client/src/library/`: shared client integrations and reusable utilities. Inspect before adding another provider, API client, or library wrapper.
- `app/client/src/config/`: centralized frontend environment configuration. Use this instead of direct `process.env` reads in feature code.
- `app/client/package.json`: authoritative list of installed dependencies and scripts. Check it before using or installing a package.
- Shared components: `app/client/src/components` (`ui/` primitives, `layout/`). Search there before adding a page-local component.
- Storybook: `app/client/.storybook` config (`main.ts` globs `stories/**/*.stories.@(js|jsx|mjs|ts|tsx)` and serves `public/` via `staticDirs`, so `next/image` assets in `public/` work in stories); page stories live in `app/client/stories`. Check `preview.tsx` and an existing story (e.g. `stories/page.stories.tsx`) before adding a new one.

## Storybook UI tests

When creating or restructuring a page, also create or update its Storybook story in the same change — the story is the page's UI test:

- Put page stories in `app/client/stories/<route>.stories.tsx`, following `stories/page.stories.tsx`: `title: "Pages/<Route>"`, the route's default-exported page as `component`, types from `@storybook/nextjs-vite` (`Meta`, `StoryObj`). Stories live in `stories/`, not inside the route folder.
- Use `parameters: { layout: "fullscreen" }` for full-page stories.
- Wrap the story in the providers the page needs via meta `decorators` (e.g. `QueryProvider` from `app/client/src/lib/query-provider` when the page uses TanStack Query hooks). `next/navigation` (`useRouter`, `Link`, etc.) is mocked by `@storybook/nextjs-vite` — do not add another router mock — but the mock app router is only mounted when the story sets `parameters: { nextjs: { appDirectory: true } }`; without it, `useRouter` throws "invariant expected app router to be mounted".
- Add a `Default` story plus play-function tests (`play`, using `within`, `userEvent`, `expect`, and `waitFor` from `storybook/test`) covering the page's key UI behavior: primary content renders (assert by role/label, not snapshots), validation errors appear on submit, and interactive controls work (toggles such as password visibility, checkboxes, tabs). One focused story per behavior keeps failures easy to locate.
- Play functions must never call a real API. Either exercise pre-network behavior (validation, toggles, rendering) or mock the route's `_hooks/<feature>/hook-client.ts` (or `hook.ts`) module from the story so no real request is made. Actual request/response behavior belongs in the Vitest hook tests, not in stories.
- If a component is the thing being changed (not a whole page), a component story next to it in `stories/` named for the component is fine instead of a page story.

## Validation

- Run the client test script for logic and hook tests. Do not use it as a substitute for Storybook’s visual/component workflows.
- Run `bun run build-storybook` in `app/client` after adding or changing stories, and confirm the stories' play functions pass (open the story in Storybook, or run a configured Storybook test runner if one exists). Vitest does not execute stories, so a green Vitest run alone does not validate them.
- Run the frontend production build after page or route changes.
- Run the repository Biome CI check and distinguish existing warnings from findings introduced by the new files.
