import { RoleType } from '@modules/base/auth/domain/enum';

export interface UserDirectoryPort {
  findNames(ids: string[]): Promise<Map<string, string>>;
  /** Is this user an active member of the request tenant? */
  isActiveMember(userId: string): Promise<boolean>;
  /** Active OWNER and MANAGER users of the request tenant (escalations, 07.12). */
  findManagerIds(): Promise<string[]>;
  /** The user and the others of their team, active or not (12.13 team scope). */
  findTeamMateIds(userId: string): Promise<string[]>;
  /** The built-in role of a user of the request tenant, or null. */
  findRole(userId: string): Promise<RoleType | null>;
  /** Re-entered password check before a step that can't be undone (16.08, 16.14). */
  checkPassword(userId: string, password: string): Promise<boolean>;
}

export const USER_DIRECTORY_PORT = Symbol('USER_DIRECTORY_PORT');
