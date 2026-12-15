import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { SURVEY_TEXT_MAX_LENGTH } from '../constant';

/** When the organization sends a satisfaction survey, and its SMS text (20.11). */
@Entity('survey_settings')
@Index('uq_survey_settings_tenant', ['tenantId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class SurveySettings extends TenantOwnedEntity {
  @Column({ name: 'after_invoice_paid', type: 'boolean', default: false })
  afterInvoicePaid!: boolean;

  @Column({ name: 'after_visit_closed', type: 'boolean', default: false })
  afterVisitClosed!: boolean;

  @Column({ name: 'after_ticket_closed', type: 'boolean', default: false })
  afterTicketClosed!: boolean;

  @Column({
    name: 'after_appointment_attended',
    type: 'boolean',
    default: false,
  })
  afterAppointmentAttended!: boolean;

  @Column({
    name: 'message_text',
    type: 'varchar',
    length: SURVEY_TEXT_MAX_LENGTH,
  })
  messageText!: string;

  /** Rows changed up to this time were already checked by the worker. */
  @Column({ name: 'scanned_until', type: 'timestamptz', nullable: true })
  scannedUntil!: Date | null;
}
