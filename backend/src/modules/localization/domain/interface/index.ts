import { TenantStorePort } from '@modules/base/repository/domain/interface';

/** Two one-row-per-owner tables: one store. */
export type LocalizationStorePort = TenantStorePort;

export const LOCALIZATION_STORE_PORT = Symbol('LOCALIZATION_STORE_PORT');
