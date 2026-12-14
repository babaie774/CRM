export interface NewTenantOwnerInput {
  tenantId: string;
  fullName: string;
  phone: string;
  password: string;
}

/** New customer setup (29.04) adds the first OWNER through this port. */
export interface TenantOwnerSetupPort {
  createOwner(input: NewTenantOwnerInput): Promise<{ userId: string }>;
}

export const TENANT_OWNER_SETUP_PORT = Symbol('TENANT_OWNER_SETUP_PORT');
