# ADR 0001 — Password reset token request (forgot-password)

## Status
Accepted

## Context
The Login screen needs a "Forgot password" flow. Step 1 requests a password reset
token for a given email address. The backend must generate a token, persist it on
the User document with an expiry, and return it to the client so the client can
display it (the token is treated as the thing the user carries to a later reset step).

## Decision
- Add two fields to the `User` model: `resetToken?: string` and
  `resetTokenExpiry?: Date`. These are the canonical fields for a pending password
  reset, separate from the pre-existing, unused `passwordResetToken` /
  `passwordResetExpireTime` fields.
- Implement `forgotPassword` in `authController`:
  - `POST /auth/forgot-password` with `{ email }`.
  - Looks up the user by email. Missing email → 400; unknown email → 404.
  - Generates a `crypto.randomBytes(32).toString('hex')` token.
  - Stores `resetToken` and `resetTokenExpiry` (15 minutes from now) on the
    document and saves it.
  - Responds `200` with `{ status, message, token }`.
- Route is registered in `userRoutes` at `/forgot-password` and the router is
  mounted at `/auth` (canonical, used by the frontend API client) as well as
  `/api/auth` (aliased to match the task's stated endpoint). The pre-existing
  `/users` mount is preserved.
- The controller follows the existing `try/catch` + `res.status().json()` style of
  `authController` rather than the `catchAsync`/`AppError` pipeline, because the app
  does not yet wire the error-handling middleware for non-`/api` paths.

## Consequences
- Clients can obtain a token in step 1 and display it; a later reset step can
  consume `resetToken` + `resetTokenExpiry`.
- Exposing the router at `/auth` and `/api/auth` also re-exposes the scaffold
  `GET /` (list users) and `POST /` (create user) handlers at those prefixes. This
  is a known trade-off of sharing one router; it can be split into a dedicated auth
  router when auth endpoints land.
