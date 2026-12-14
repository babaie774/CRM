import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { DEFAULT_LOCK_MINUTES } from '../constant';
import { CallListKind } from '../enum';
import { ListField, OutcomeCode } from '../interface/call-bank.types';

/**
 * A batch of call data with its own path: fields to fill, result codes and
 * their effects, lock time and round (27.01, 27.08, 27.12).
 */
@Entity('call_list')
@Index('idx_call_list_tenant', ['tenantId', 'isArchived'])
export class CallList extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 16 })
  kind!: CallListKind;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  fields!: ListField[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  codes!: OutcomeCode[];

  @Column({ name: 'lock_minutes', type: 'int', default: DEFAULT_LOCK_MINUTES })
  lockMinutes!: number;

  /** Raised by a recharge; records called in an older round come back (27.09). */
  @Column({ type: 'int', default: 1 })
  round!: number;

  /** The caller keeps the lead they send to sales; otherwise routing decides. */
  @Column({ name: 'is_assign_to_caller', type: 'boolean', default: true })
  isAssignToCaller!: boolean;

  @Column({ name: 'is_archived', type: 'boolean', default: false })
  isArchived!: boolean;
}
