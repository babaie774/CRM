import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';

import { ActorAccess } from './actor-access.interface';

/** Who is making the request. Built from the verified access token only. */
export interface RequestActor {
  userId: string;
  tenantId: string | null;
  role: RoleType;
  packages: PackageKey[];
  /** Login session of an HTTP request; absent in jobs. */
  sessionId?: string;
  /** Rights of a custom role (12.13); absent on a built-in role. */
  access?: ActorAccess;
}
