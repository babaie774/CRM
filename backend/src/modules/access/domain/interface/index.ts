import { TenantStorePort } from '@modules/base/repository/domain/interface';

/** Custom roles, assignments, units and members are small tables: one store. */
export type AccessStorePort = TenantStorePort;

export const ACCESS_STORE_PORT = Symbol('ACCESS_STORE_PORT');
