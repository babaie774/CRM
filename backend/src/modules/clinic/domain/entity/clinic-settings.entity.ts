import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import {
  DEFAULT_CANCEL_HOURS,
  DEFAULT_MAX_RESCHEDULES,
  DEFAULT_OFFER_COUNT,
} from '../constant/clinic.constants';

/** One row per tenant: the visit flow and booking rules of the clinic. */
@Entity('clinic_settings')
@Index('uq_clinic_settings_tenant', ['tenantId'], { unique: true })
export class ClinicSettings extends TenantOwnedEntity {
  /** Patients wait in a queue before the doctor calls them (28.05). */
  @Column({ name: 'has_waiting_step', type: 'boolean', default: true })
  hasWaitingStep!: boolean;

  /** A finished visit goes to reception for payment or next booking (28.10). */
  @Column({ name: 'has_checkout_step', type: 'boolean', default: true })
  hasCheckoutStep!: boolean;

  /** Free cancel or move until this many hours before the slot (25.12). */
  @Column({ name: 'cancel_hours', type: 'int', default: DEFAULT_CANCEL_HOURS })
  cancelHours!: number;

  /** Charged to the wallet on a late cancel when no deposit covers it. Rials. */
  @Column({
    name: 'late_cancel_fee',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  lateCancelFee!: number;

  @Column({
    name: 'max_reschedules',
    type: 'int',
    default: DEFAULT_MAX_RESCHEDULES,
  })
  maxReschedules!: number;

  /** How many people on the waiting list hear about a freed slot (25.11). */
  @Column({ name: 'offer_count', type: 'int', default: DEFAULT_OFFER_COUNT })
  offerCount!: number;

  /** New clinical notes start confidential (only their doctor reads them). */
  @Column({ name: 'is_confidential_default', type: 'boolean', default: false })
  isConfidentialDefault!: boolean;

  /**
   * Economy mode for a small clinic (28.13): the panel shows only reception,
   * bookings, patient files and payments; one switch brings everything back.
   */
  @Column({ name: 'is_economy', type: 'boolean', default: false })
  isEconomy!: boolean;
}
