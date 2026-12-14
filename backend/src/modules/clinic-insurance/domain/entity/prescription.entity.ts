import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  INSURANCE_CODE_MAX_LENGTH,
  INSURANCE_ERROR_MAX_LENGTH,
  INSURANCE_TEXT_MAX_LENGTH,
} from '../constant';
import { InsurerKind, PrescriptionStatus } from '../enum';

/** One line of a prescription: a drug, test or service. */
export interface PrescriptionItem {
  /** National drug or service code (IRC, generic code), when known. */
  code: string | null;
  name: string;
  dose: string | null;
  quantity: number;
  instructions: string | null;
}

/** An electronic prescription written in a visit (28.14). */
@Entity({ name: 'clinic_prescription' })
@Index('ix_clinic_prescription_contact', ['tenantId', 'contactId'])
export class Prescription extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'visit_id', type: 'uuid', nullable: true })
  visitId!: string | null;

  @Column({ name: 'doctor_user_id', type: 'uuid' })
  doctorUserId!: string;

  /** Medical council number of the doctor, sent with the prescription. */
  @Column({
    name: 'doctor_code',
    type: 'varchar',
    length: INSURANCE_CODE_MAX_LENGTH,
  })
  doctorCode!: string;

  @Column({ type: 'varchar', length: 20 })
  insurer!: InsurerKind;

  @Column({
    name: 'national_code',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  nationalCode!: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  items!: PrescriptionItem[];

  @Column({
    type: 'varchar',
    length: INSURANCE_TEXT_MAX_LENGTH,
    nullable: true,
  })
  note!: string | null;

  @Column({ type: 'varchar', length: 20, default: PrescriptionStatus.DRAFT })
  status!: PrescriptionStatus;

  /** The insurer's tracking code once registered. */
  @Column({
    name: 'tracking_code',
    type: 'varchar',
    length: INSURANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  trackingCode!: string | null;

  @Column({ name: 'is_manual', type: 'boolean', default: false })
  isManual!: boolean;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt!: Date | null;

  @Column({
    type: 'varchar',
    length: INSURANCE_ERROR_MAX_LENGTH,
    nullable: true,
  })
  error!: string | null;
}
