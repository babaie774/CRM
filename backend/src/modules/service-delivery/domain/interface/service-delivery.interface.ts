import { TenantStorePort } from '@modules/base/repository/domain/interface';

export type ServiceDeliveryStorePort = TenantStorePort;

export const SD_STORE_PORT = Symbol('SD_STORE_PORT');
