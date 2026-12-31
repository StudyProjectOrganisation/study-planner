---

name: endpoint-development
description: Create or change HTTP endpoints in the Study Planner server using this repository’s conventions. Use whenever adding an endpoint, route, controller handler, or request/response contract; inspect config, library, utility, and shared code first, and use shared Zod schemas instead of NestJS DTOs.
---

# Create a server endpoint

Before writing endpoint code, inspect the relevant conventions and existing functionality in all of these areas:

- `app/server/src/config/` for configuration and environment access.
- `app/server/src/library/` for shared server integrations, including the existing NestJS/Zod validation wrapper.
- `app/server/src/utility/` (or `utils/`, if the project uses that name) for reusable server helpers.
- `app/shared/`, especially `src/schema/`, for schemas and types shared between the server and client.

Also read the nearest existing feature/controller and its tests. Reuse existing code when it fits; do not create a competing helper or duplicate a schema.

## Request and response schemas

- Do not define NestJS DTO classes or use `createZodDto` for endpoint contracts.
- Search `app/shared/src/schema/` for an existing schema before creating one. Reuse and extend it when appropriate; otherwise define the new Zod schema in that shared schema folder.
- Export the schema and infer its TypeScript type from the schema (`z.infer<typeof schema>`). Keep the validation contract and its type together in shared code rather than duplicating either in the server.
- Check `app/shared/package.json` exports and the shared package’s existing import conventions. Update exports only as needed so both server and client can consume the schema through the workspace package.
- Validate incoming endpoint data against the shared schema. Inspect `app/server/src/main.ts` and `app/server/src/library/nestjs-zod/` to understand current validation behavior. Do not pass the schema through a Nest DTO just to satisfy a DTO-based pipe. Use or implement a schema-aware validation path consistent with the existing library; keep reusable validation infrastructure in `library/`, not in a feature controller.
- Use the same shared schema for client/server validation where applicable. Keep response contracts explicit and avoid returning database models directly when that would expose internal fields.

## Endpoint implementation

- Build every new endpoint inside the `app/server/src/module/` folder. Each feature gets its own folder there containing its NestJS module, controller, service, and related tests; do not create new top-level folders under `app/server/src/`.
- Follow the existing NestJS module, controller, service, and data-access organization. Controllers handle HTTP concerns; put business rules in services and data access in the existing persistence layer.
- Check configuration through the established config module rather than reading environment variables ad hoc.
- Reuse existing library and utility functions when applicable, and avoid adding another dependency or abstraction without a concrete need.
- Preserve established route naming, authentication/authorization, status codes, error handling, and response conventions. Do not weaken access checks or expose secrets or internal data.
- Add or update focused tests for validation and endpoint behavior, including invalid input and relevant authorization/error cases.
- Run the server’s relevant tests, lint, and build checks after implementation.
