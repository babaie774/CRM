import { PackageKey, RoleType } from '../enum';

export interface AccessTokenPayload {
  sub: string;
  tenantId: string | null;
  role: RoleType;
  packages: PackageKey[];
  sessionId: string;
}
