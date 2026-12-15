import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/**
 * The answer to a change sent with an Idempotency-Key, so a change the
 * offline outbox sends twice is saved once (15.14).
 */
@Entity('idempotency_record')
@Index('uq_idempotency_record', ['tenantId', 'userId', 'key'], {
  unique: true,
})
@Index('idx_idempotency_record_created', ['createdAt'])
export class IdempotencyRecord extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 80 })
  key!: string;

  @Column({ type: 'varchar', length: 10 })
  method!: string;

  @Column({ type: 'varchar', length: 300 })
  path!: string;

  @Column({ type: 'jsonb', nullable: true })
  body!: unknown;
}
