import { AccessSection } from '@modules/base/auth/domain/enum';
import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/**
 * A key an external system uses instead of a login (16.04). Only the SHA-256
 * of the key is stored; the key itself is shown once, on creation.
 */
@Entity('api_key')
@Index('uq_api_key_hash', ['keyHash'], { unique: true })
@Index('idx_api_key_tenant', ['tenantId', 'createdAt'])
export class ApiKey extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 60 })
  name!: string;

  /** Start of the key, shown in lists so people can tell keys apart. */
  @Column({ name: 'display_prefix', type: 'varchar', length: 24 })
  displayPrefix!: string;

  @Column({ name: 'key_hash', type: 'char', length: 64 })
  keyHash!: string;

  @Column({ name: 'can_write', type: 'boolean', default: false })
  canWrite!: boolean;

  /** Sections the key may use; null = all (16.04). */
  @Column({ type: 'text', array: true, nullable: true })
  sections!: AccessSection[] | null;

  /** A short-lived read-only key for trying the API from the docs (16.15). */
  @Column({ name: 'is_test', type: 'boolean', default: false })
  isTest!: boolean;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId!: string;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt!: Date | null;

  @Column({ name: 'last_used_at', type: 'timestamptz', nullable: true })
  lastUsedAt!: Date | null;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt!: Date | null;
}
