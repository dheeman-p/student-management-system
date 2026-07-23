// The User model now lives in Prisma (see prisma/schema.prisma).
// These re-exports keep a single import surface for application code.
export type { User } from '@prisma/client';
export { Role } from '@prisma/client';
