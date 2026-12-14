import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { FINANCE_ERROR_MAX_LENGTH } from '../constant';
import { TaxSubject, TaxSubmissionStatus } from '../enum';

/** One invoice sent to the tax system (18.18). */
@Entity('tax_submission')
@Index('ix_tax_submission_invoice', ['tenantId', 'invoiceId'])
@Index('ix_tax_submission_pending', ['status'])
@Index('uq_tax_submission_tax_id', ['taxId'], { unique: true })
export class TaxSubmission extends TenantOwnedEntity {
  @Column({ name: 'invoice_id', type: 'uuid' })
  invoiceId!: string;

  @Column({ name: 'invoice_number', type: 'int' })
  invoiceNumber!: number;

  @Column({ type: 'varchar', length: 14 })
  subject!: TaxSubject;

  /** The 22-character tax id. */
  @Column({ name: 'tax_id', type: 'varchar', length: 22 })
  taxId!: string;

  @Column({ type: 'varchar', length: 10, default: TaxSubmissionStatus.PENDING })
  status!: TaxSubmissionStatus;

  /** The tax system's reference number, for the status inquiry. */
  @Column({
    name: 'reference_number',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  referenceNumber!: string | null;

  @Column({
    type: 'varchar',
    length: FINANCE_ERROR_MAX_LENGTH,
    nullable: true,
  })
  errors!: string | null;

  @Column({ name: 'sent_at', type: 'timestamptz' })
  sentAt!: Date;

  @Column({ name: 'checked_at', type: 'timestamptz', nullable: true })
  checkedAt!: Date | null;

  @Column({ name: 'check_count', type: 'int', default: 0 })
  checkCount!: number;

  @Column({ name: 'sent_by', type: 'uuid' })
  sentBy!: string;
}
