# Project Brief

## What & why
A student-management system API. The README is only a title stub, so the project’s intent is inferred from its dependencies: a TypeScript + Express backend that manages student data persisted in MongoDB, with self-documenting OpenAPI endpoints and password-hashed credential support. It provides a standard CRUD-style backend for student records with API documentation served out of the box.

## Key features
- Express REST API with `start`/`dev` runtime scripts
- MongoDB persistence via the Mongoose ODM
- Self-hosted OpenAPI/Swagger docs (`swagger-jsdoc` + `swagger-ui-express`)
- bcryptjs password hashing for user/account credentials
- TypeScript end-to-end, with `ts-node-dev` for development hot-reload
- Environment-driven configuration through `dotenv`

## Tech stack
- **Language:** TypeScript (Node.js)
- **Web framework:** Express
- **Database:** MongoDB via Mongoose
- **API docs:** swagger-jsdoc, swagger-ui-express
- **Auth helper:** bcryptjs
- **Config:** dotenv
- **Dev tooling:** ts-node-dev, typescript
- **Type packages:** @types/express, @types/mongoose, @types/node, @types/bcryptjs, @types/swagger-jsdoc, @types/swagger-ui-express

## Architecture at a glance
The module map is a single top-level module: `src` (module docs at `modules/src.md` if generated; `PROJECT_MAP.md` would hold the canonical map). Based on the dependency set, the app follows a conventional Express + Mongoose + TypeScript layout under `src/`:

- Entry point bootstraps Express and connects to MongoDB; `dotenv` loads environment credentials
- Mongoose models persist student records; bcryptjs hashes passwords for account endpoints
- Swagger JSDoc annotations on routes are aggregated and served through `swagger-ui-express`
- `build`/`start` run the compiled output; `dev` runs the source via `ts-node-dev`

No deeper module structure was provided in the inputs, so the above is inferred from dependencies rather than observed files.

## Conventions
- **Scripts** (from `package.json`): `test`, `start`, `build`, `dev`
- **Build/runtime:** `build` produces runnable JS that `start` executes; `dev` runs TypeScript directly via ts-node-dev
- **Static checks:** no lint script is declared; the TypeScript compiler (`typescript`) is the only evident static check
- **Dependencies:** typed via `@types/*` packages alongside runtime deps
- **Config:** environment variables loaded with `dotenv`

## Pointers
- `README.md` — currently a stub (`# student-management-system`); treat as a TODO for real docs
- `package.json` — authoritative source for scripts and dependencies
- `PROJECT_MAP.md` / `modules/<name>.md` — module-level docs if generated
- **Secondary repository (not deep-scanned):** `dheeman-p/student-management-system`