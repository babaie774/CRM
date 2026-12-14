import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { SequenceStep } from '../interface/marketing-automation.types';

/** Timed follow-up steps for one contact, stopped by a reply (07.10, 08.09). */
@Entity('follow_up_sequence')
@Index('idx_follow_up_sequence_tenant', ['tenantId'])
export class FollowUpSequence extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  steps!: SequenceStep[];

  @Column({ name: 'stop_on_reply', type: 'boolean', default: true })
  stopOnReply!: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
