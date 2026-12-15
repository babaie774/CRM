import { PackageKey } from '@modules/base/auth/domain/enum';

export interface TenantAccessInfo {
  tenantId: string;
  name: string;
  packages: PackageKey[];
  maxUsers: number;
  maxStorageMb: number;
  maxSmsPerMonth: number;
  isActive: boolean;
}

/** What other modules (login, seat limit) may read about a tenant. */
export interface TenantLookupPort {
  findAccessBySlug(slug: string): Promise<TenantAccessInfo | null>;
  findAccessById(tenantId: string): Promise<TenantAccessInfo | null>;
}

export const TENANT_LOOKUP_PORT = Symbol('TENANT_LOOKUP_PORT');
