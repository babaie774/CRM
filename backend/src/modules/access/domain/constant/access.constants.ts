export enum OrgUnitKind {
  BRANCH = 'branch',
  UNIT = 'unit',
}

export const CUSTOM_ROLE_MAX = 30;
export const ORG_UNIT_MAX = 200;
export const ORG_UNIT_MAX_DEPTH = 5;
export const ORG_UNIT_MEMBERS_MAX = 500;
/** How long a resolved role stays in memory before it is read again. */
export const ACCESS_CACHE_MS = 30_000;
