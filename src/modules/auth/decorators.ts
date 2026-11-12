import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'cvem:is-public';

/** Mark a route as reachable without a JWT (login, public share links). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'cvem:roles';

/** Restrict a route to specific roles (checked after authentication). */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

export const PERMISSIONS_KEY = 'cvem:permissions';

/**
 * Require every listed permission. `admin` passes automatically; other
 * accounts need the permission in their effective set.
 */
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);

export const CONSOLE_ACCESS_KEY = 'cvem:console-access';

export type ConsoleAccessMode = 'dual' | 'console-only';

/**
 * The route accepts a console token as well as an application token. Used by the
 * control-plane controllers the master console operates (departments, users,
 * audit). Everywhere else a console token is rejected by the guard.
 */
export const ConsoleAccess = () => SetMetadata(CONSOLE_ACCESS_KEY, 'dual');

/** The route accepts console tokens only; application administrators cannot reach it. */
export const ConsoleOnly = () => SetMetadata(CONSOLE_ACCESS_KEY, 'console-only');
