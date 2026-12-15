import { PackageKey } from '@modules/base/auth/domain/enum';

import { TenantStatus } from '../../domain/enum';

export interface TenantLimits {
  packages: PackageKey[];
  maxUsers: number;
  maxStorageMb: number;
  maxSmsPerMonth: number;
}

export interface NewTenantInput extends TenantLimits {
  name: string;
  slug: string;
  contactPhone: string | null;
  /** Last day the tenant may log in (subscription end plus grace days). */
  accessEndsAt: string | null;
}

export interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  contactPhone: string | null;
}

/** Billing (subscription module) changes what a tenant may use through this port. */
export interface TenantAdminPort {
  createTenant(input: NewTenantInput): Promise<TenantSummary>;
  findSummary(tenantId: string): Promise<TenantSummary | null>;
  /** How many businesses exist; a customer's own server holds exactly one. */
  countTenants(): Promise<number>;
  applyLimits(tenantId: string, limits: TenantLimits): Promise<void>;
  setAccess(
    tenantId: string,
    status: TenantStatus,
    accessEndsAt: string | null
  ): Promise<void>;
}

export const TENANT_ADMIN_PORT = Symbol('TENANT_ADMIN_PORT');
