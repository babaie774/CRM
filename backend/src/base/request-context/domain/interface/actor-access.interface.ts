import {
  AccessAction,
  AccessSection,
  DataScope,
} from '@modules/base/auth/domain/enum';

export interface SectionAccess {
  actions: AccessAction[];
  scope: DataScope;
}

/**
 * What a user with a custom role may do (12.13). Absent for users on a
 * built-in role, whose rights come from the role alone.
 */
export interface ActorAccess {
  roleId: string;
  sections: Partial<Record<AccessSection, SectionAccess>>;
  hiddenFields: Partial<Record<AccessSection, string[]>>;
  /** Users whose records count as "my team" (the actor included). */
  teamUserIds: string[];
  /** Users of the actor's branches and units below them (16.03). */
  branchUserIds: string[];
}
