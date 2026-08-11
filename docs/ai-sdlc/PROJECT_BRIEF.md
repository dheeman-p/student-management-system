# Project Brief

## What & why
A backend-only student management system. It exposes an HTTP API built on Express, persisted with MongoDB via Mongoose, so student data can be managed over the wire. The README provides no further description, so precise behavior is inferred from the dependency set (Express + Mongoose + bcryptjs + Swagger point to a REST API with authenticated user accounts).

## Key features
Inferred from the declared dependencies; the README gives no explicit feature list:
- REST API server powered by Express
- MongoDB persistence via Mongoose ODM
- Password hashing with bcryptjs (implies user/account authentication)
- Auto-generated Swagger/OpenAPI documentation (swagger-jsdoc + swagger-ui-express)
- Environment-based configuration via dotenv
- TypeScript end-to-end, with a watch-mode dev server

## Tech stack
- **Language:** TypeScript (Node.js)
- **Backend:** Express
- **ODM:** Mongoose
- **Auth/hashing:** bcryptjs
- **API docs:** swagger-jsdoc, swagger-ui-express
- **Config:** dotenv
- **Dev tooling:** ts-node-dev, typescript, plus `@types/*` packages
- **Database:** MongoDB (implied by Mongoose)

## Architecture at a glance
The project is a single TypeScript backend rooted in `src/` — the only top-level module reported, so no per-module breakdown is available. (Any detailed module docs would live under `modules/<name>.md`, and a `PROJECT_MAP.md` would be the entry point, but neither was provided in the inputs.) Based on the dependency set, the codebase likely decomposes as:
- An Express application wiring routes and middleware
- Mongoose schemas/models for data access
- Swagger spec generation (swagger-jsdoc) served through the UI (swagger-ui-express)
- bcryptjs used where passwords are created/verified
- dotenv loading configuration such as DB URI and port

## Conventions
- `npm run dev` — watch-mode dev server via ts-node-dev
- `npm run build` — compile TypeScript
- `npm start` — run the compiled build
- `npm test` — a test script is declared, but no test framework (e.g., jest/mocha/vitest) is listed in the manifest, so its behavior is not verifiable from the provided inputs
- All packages — including `@types/*` and tooling — are listed under `dependencies` rather than `devDependencies`
- No lint or formatter config is present in the provided inputs

## Pointers
- `README.md` — currently only the project title; no setup, usage, or API documentation
- `package.json` — source of truth for scripts and dependencies
- `src/` — the only top-level module; all application code lives here
- Secondary repository (listed for reference, not deep-scanned): `dheeman-p/student-management-system`