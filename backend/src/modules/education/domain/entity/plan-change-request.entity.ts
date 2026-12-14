import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { TEXT_MAX_LENGTH } from '../constant/education.constants';
import { ChangeRequestStatus } from '../enum';

/** A student's request to change their plan (22.13). */
@Entity('plan_change_request')
@Index('idx_plan_change_request_status', ['tenantId', 'status'])
export class PlanChangeRequest extends TenantOwnedEntity {
  @Column({ name: 'plan_id', type: 'uuid' })
  planId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH })
  text!: string;

  @Column({ type: 'varchar', length: 12, default: ChangeRequestStatus.OPEN })
  status!: ChangeRequestStatus;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH, nullable: true })
  answer!: string | null;

  @Column({ name: 'answered_by_user_id', type: 'uuid', nullable: true })
  answeredByUserId!: string | null;

  @Column({ name: 'answered_at', type: 'timestamptz', nullable: true })
  answeredAt!: Date | null;
}
