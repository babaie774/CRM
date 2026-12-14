export interface UserDirectoryPort {
  findNames(ids: string[]): Promise<Map<string, string>>;
  /** Is this user an active member of the request tenant? */
  isActiveMember(userId: string): Promise<boolean>;
  /** Active OWNER and MANAGER users of the request tenant (escalations, 07.12). */
  findManagerIds(): Promise<string[]>;
}

export const USER_DIRECTORY_PORT = Symbol('USER_DIRECTORY_PORT');
