import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { INSURANCE_TEXT_MAX_LENGTH } from '../constant';
import { CoverageStatus, InsurerKind } from '../enum';

/** One coverage check of a patient at reception (28.14). */
@Entity({ name: 'clinic_insurance_check' })
@Index('ix_clinic_insurance_check_contact', ['tenantId', 'contactId'])
export class InsuranceCheck extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'visit_id', type: 'uuid', nullable: true })
  visitId!: string | null;

  @Column({ type: 'varchar', length: 20 })
  insurer!: InsurerKind;

  @Column({ name: 'national_code', type: 'varchar', length: 10 })
  nationalCode!: string;

  @Column({ type: 'varchar', length: 20 })
  status!: CoverageStatus;

  /** Typed by staff from the insurer's site, not read through the bridge. */
  @Column({ name: 'is_manual', type: 'boolean', default: false })
  isManual!: boolean;

  @Column({
    name: 'plan_name',
    type: 'varchar',
    length: INSURANCE_TEXT_MAX_LENGTH,
    nullable: true,
  })
  planName!: string | null;

  @Column({ name: 'cover_percent', type: 'smallint', nullable: true })
  coverPercent!: number | null;

  @Column({ name: 'valid_until', type: 'date', nullable: true })
  validUntil!: string | null;

  @Column({
    type: 'varchar',
    length: INSURANCE_TEXT_MAX_LENGTH,
    nullable: true,
  })
  message!: string | null;

  @Column({ name: 'checked_by_user_id', type: 'uuid' })
  checkedByUserId!: string;
}
