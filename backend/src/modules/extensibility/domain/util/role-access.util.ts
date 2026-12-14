import { RoleType } from '@modules/base/auth/domain/enum';

import { ApprovalStep } from '../entity';

/** Empty = everyone; the owner may always (24.01). */
export const roleAllowed = (allowed: RoleType[], role: RoleType): boolean =>
  role === RoleType.OWNER || allowed.length === 0 || allowed.includes(role);

/** Whether this user decides this step (24.07). */
export const decidesStep = (
  step: ApprovalStep,
  actor: { userId: string; role: RoleType }
): boolean => {
  if (step.userId) return step.userId === actor.userId;
  if (step.role === RoleType.OWNER) return actor.role === RoleType.OWNER;
  return actor.role === RoleType.OWNER || actor.role === RoleType.MANAGER;
};
