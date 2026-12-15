/**
 * ADMIN and SUPPORT are platform staff (no tenant). OWNER, MANAGER and AGENT
 * belong to one tenant. AGENT sees only the records it owns (12.03).
 */
export enum RoleType {
  ADMIN = 'ADMIN',
  SUPPORT = 'SUPPORT',
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  AGENT = 'AGENT',
}
