import { AccessSection, PackageKey, RoleType } from '../enum';

/** Who an accepted API key acts as. */
export interface ApiKeyIdentity {
  keyId: string;
  tenantId: string;
  /** The user who created the key; records made through the API belong to them. */
  userId: string;
  role: RoleType;
  packages: PackageKey[];
  canWrite: boolean;
  /** The sections the key may use; null means every section (16.04). */
  sections: AccessSection[] | null;
}

/**
 * Implemented by the business module that stores API keys and registered
 * at startup, so the auth guard never imports a business module.
 */
export interface ApiKeyVerifier {
  verify(rawKey: string): Promise<ApiKeyIdentity | null>;
}
