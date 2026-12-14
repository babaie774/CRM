/** Password hashing for other logins (the customer portal) with the staff scheme. */
export interface PasswordHasherPort {
  hash(password: string): Promise<string>;
  verify(password: string, stored: string | null | undefined): Promise<boolean>;
}

export const PASSWORD_HASHER_PORT = Symbol('PASSWORD_HASHER_PORT');
