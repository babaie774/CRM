import { TenantStorePort } from '@modules/base/repository/domain/interface';

export type SecurityPolicyStorePort = TenantStorePort;
export const SECURITY_POLICY_STORE_PORT = Symbol('SECURITY_POLICY_STORE_PORT');

/** Worker only: deletes old log rows of every business by its own policy. */
export interface RetentionRepositoryPort {
  purgeAuditLog(batchSize: number): Promise<number>;
  purgeMessageLog(batchSize: number): Promise<number>;
}
export const RETENTION_REPOSITORY_TOKEN = Symbol('RETENTION_REPOSITORY_TOKEN');
