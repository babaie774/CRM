import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  DEPARTMENT_MAX_LENGTH,
  NOTE_MAX_LENGTH,
} from '../constant/clinic.constants';
import { ReferralStatus } from '../enum';

/** A patient sent from one visit to another doctor or department (28.07). */
@Entity('clinic_referral')
@Index('idx_clinic_referral_status', ['tenantId', 'status'])
export class ClinicReferral extends TenantOwnedEntity {
  @Column({ name: 'from_visit_id', type: 'uuid' })
  fromVisitId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'from_user_id', type: 'uuid' })
  fromUserId!: string;

  @Column({ name: 'to_user_id', type: 'uuid', nullable: true })
  toUserId!: string | null;

  @Column({
    name: 'to_department',
    type: 'varchar',
    length: DEPARTMENT_MAX_LENGTH,
    nullable: true,
  })
  toDepartment!: string | null;

  @Column({ name: 'service_id', type: 'uuid', nullable: true })
  serviceId!: string | null;

  @Column({ type: 'varchar', length: NOTE_MAX_LENGTH })
  reason!: string;

  @Column({ type: 'varchar', length: 10, default: ReferralStatus.OPEN })
  status!: ReferralStatus;

  @Column({ name: 'visit_id', type: 'uuid', nullable: true })
  visitId!: string | null;
}
