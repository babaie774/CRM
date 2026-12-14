import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import {
  DEPARTMENT_MAX_LENGTH,
  NAME_MAX_LENGTH,
} from '../constant/clinic.constants';
import { FormField } from '../interface/clinic.types';

/** A service of the clinic with its form, consent text and price (23.01, 28.12). */
@Entity('clinic_service')
@Index('idx_clinic_service_tenant', ['tenantId', 'isActive'])
export class ClinicService extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: NAME_MAX_LENGTH })
  name!: string;

  @Column({ type: 'varchar', length: DEPARTMENT_MAX_LENGTH, nullable: true })
  department!: string | null;

  @Column({ name: 'duration_minutes', type: 'int' })
  durationMinutes!: number;

  /** Rials. */
  @Column({ type: 'bigint', default: 0, transformer: moneyTransformer })
  price!: number;

  /** Rials; 0 means no deposit is needed to hold a booking (25.13). */
  @Column({
    name: 'deposit_amount',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  depositAmount!: number;

  /** Days until the follow-up the doctor usually asks for. */
  @Column({ name: 'follow_up_days', type: 'int', nullable: true })
  followUpDays!: number | null;

  @Column({ name: 'form_fields', type: 'jsonb', default: () => "'[]'" })
  formFields!: FormField[];

  @Column({ name: 'consent_text', type: 'text', nullable: true })
  consentText!: string | null;

  /** Goes up each time the consent text changes (28.09). */
  @Column({ name: 'consent_version', type: 'int', default: 0 })
  consentVersion!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
