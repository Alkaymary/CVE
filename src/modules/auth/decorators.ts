import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'cvem:is-public';

/** Mark a route as reachable without a JWT (login, public share links). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'cvem:roles';

/** Restrict a route to specific roles (checked after authentication). */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
