import { RoleType } from '../enum/role-type.enum';

/** The role matrix: the only place that lists roles together. */

/** Every tenant user. */
export const TENANT_ROLES: readonly RoleType[] = [
  RoleType.OWNER,
  RoleType.MANAGER,
  RoleType.AGENT,
];

/** Roles that see every record of the tenant, not only their own, and manage settings. */
export const TENANT_WIDE_ROLES: readonly RoleType[] = [
  RoleType.OWNER,
  RoleType.MANAGER,
];
