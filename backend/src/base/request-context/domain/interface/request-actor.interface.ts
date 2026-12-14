import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';

/** Who is making the request. Built from the verified access token only. */
export interface RequestActor {
  userId: string;
  tenantId: string | null;
  role: RoleType;
  packages: PackageKey[];
  /** Login session of an HTTP request; absent in jobs. */
  sessionId?: string;
}
