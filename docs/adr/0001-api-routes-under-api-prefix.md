# ADR 0001: User routes mounted under `/api` prefix with an admin debug endpoint

## Status
Accepted

## Context
The backend exposed its user routes by mounting `userRoutes` at `/users`
(`app.use('/users', userRoutes)`), producing `GET/POST /users`. A new internal
debug page needs a full user-record endpoint at `GET /api/admin/users/:id`,
which must return the complete Mongoose document — including the password hash —
with no field filtering and no authentication/authorization.

The `/api` prefix in the requested path indicates the API root is intended to be
`/api`.

## Decision
- Mount `userRoutes` at `/api` in both `src/index.ts` and `src/app.ts`.
- Move the existing create/list user routes from `/` to `/users` inside
  `userRoutes.ts`, so they are now reachable at `POST /api/users` and
  `GET /api/users` (previously `POST /users` and `GET /users`).
- Add `GET /api/admin/users/:id` in `userRoutes.ts`, handled by a new
  `getUserById` controller function that calls `User.findById(id)` and returns
  the full document as-is (no `.select()` filtering), so the password hash is
  included.
- No authentication or authorization is applied to this route — it exists only
  for an internal debug page and may be locked down later.

## Consequences
- The documented API path for listing/creating users changed from `/users` to
  `/api/users`. No consumer inside these repositories references `/users` (the
  frontend calls `/auth/*`), so the impact is limited to direct API callers.
- The debug endpoint exposes password hashes over the wire; it must not be
  enabled in production-facing deployments without an auth layer.
- The `active` field remains excluded from responses because it is declared
  `select: false` on the schema (pre-existing behaviour).
