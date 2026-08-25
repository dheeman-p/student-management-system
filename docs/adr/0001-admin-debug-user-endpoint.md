# ADR 0001: Admin debug user endpoint (GET /api/admin/users/:id)

## Status
Accepted

## Context
An internal debug page needs to inspect full user records — including the password hash — to troubleshoot account issues. The user router was previously mounted at `/users` and exposed only `POST /` (create) and `GET /` (list). We need a `GET /api/admin/users/:id` route that returns the complete user document with no field filtering. No authentication or authorization is required for now; the route is for internal debugging only.

## Decision
- Mount the existing user router at `/api/admin/users` (previously `/users`), so all user management routes now live under the admin namespace:
  - `POST /api/admin/users` — create user
  - `GET /api/admin/users` — list users
  - `GET /api/admin/users/:id` — NEW admin debug endpoint
- The debug handler (`getUserById` in `controllers/authController.ts`) returns the full Mongoose document with **no field filtering**:
  - The password hash is included (the `password` field is not marked `select: false`, so it is returned by default).
  - `.select('+active')` is used so the `active` field — which the schema marks `select: false` — is also returned.
- No authentication or authorization middleware is applied to the new route. This is acceptable only because the endpoint is intended for an internal debug page.

## Consequences
- The previous `/users` paths are now `/api/admin/users`. The frontend does not depend on `/users` (it only calls `/auth/login` and `/auth/me`), so nothing breaks.
- The endpoint intentionally exposes sensitive data (password hashes) with no auth. It must be locked down (auth + field filtering) or removed before any public deployment.
