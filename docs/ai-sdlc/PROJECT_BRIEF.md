# Project Brief

## What & why
A TypeScript/Node.js backend for a student management system. It exposes an Express REST API for managing student records, persists data in MongoDB via Mongoose, and ships with password hashing and self-documenting Swagger UI. The README contains only the project title, so this brief is derived from the package manifest.

## Key features
- Express-based REST API server
- MongoDB persistence via Mongoose ODM
- Password hashing with bcryptjs (auth-oriented)
- Swagger API docs generated at runtime (swagger-jsdoc + swagger-ui-express)
- TypeScript throughout, with typed dependencies
- dotenv-based configuration

## Tech stack
- **Runtime:** Node.js, Express
- **Data:** MongoDB, Mongoose
- **Language:** TypeScript
- **Auth:** bcryptjs
- **Docs:** swagger-jsdoc, swagger-ui-express
- **Tooling:** ts-node-dev (dev runner), dotenv, typescript

## Architecture at a glance
- The only top-level module is `src/`. No `modules/*.md` docs or `PROJECT_MAP.md` were provided, so module-level detail is unavailable from the inputs.
- The shape implied by the dependencies is a single Express service: route handlers, Mongoose schemas/models for student data, bcrypt for credential hashing, and Swagger-generated API docs.
- Standard npm lifecycle scripts are declared:
  - `build` — TypeScript compilation
  - `start` — production run
  - `dev` — ts-node-dev (hot-reload development)
  - `test` — test runner (no test framework is declared in dependencies)

## Conventions
- Use the declared npm scripts: `npm run dev`, `npm run build`, `npm start`, `npm test`.
- TypeScript is the source language for all code and config; the presence of `@types/*` for every runtime dep implies strict, typed code is the norm.
- No lint or format scripts are declared.
- Note: no test framework (jest/vitest/mocha) appears in dependencies, so `npm test` may be a placeholder or use the Node built-in runner — verify before relying on it.

## Pointers
- `package.json` — the most informative provided file; lists scripts and all dependencies.
- `README.md` — currently just the project title; no setup/usage docs.
- `src/` — the only top-level module; no per-module documentation exists yet.
- **Secondary repository (not deep-scanned):** `dheeman-p/student-management-system`.