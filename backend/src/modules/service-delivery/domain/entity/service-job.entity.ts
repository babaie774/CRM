import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { ServiceJobStatus } from '../enum';

export interface ChecklistStepTemplate {
  label: string;
  hint: string | null;
}

/** A reusable list of steps for one kind of service (25.16). */
@Entity('service_checklist')
export class ServiceChecklist extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 160 })
  name!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  steps!: ChecklistStepTemplate[];

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}

export interface JobStep {
  label: string;
  hint: string | null;
  assigneeUserId: string | null;
  doneAt: string | null;
  doneByUserId: string | null;
  result: string | null;
}

/** One service delivered to one customer, step by step (25.16, 25.17). */
@Entity('service_job')
@Index('ix_service_job_contact', ['tenantId', 'contactId'])
@Index('ix_service_job_owner', ['tenantId', 'ownerUserId', 'status'])
export class ServiceJob extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'checklist_id', type: 'uuid', nullable: true })
  checklistId!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @Column({ type: 'varchar', length: 12 })
  status!: ServiceJobStatus;

  @Column({ name: 'due_at', type: 'timestamptz', nullable: true })
  dueAt!: Date | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  steps!: JobStep[];

  /** Asks the customer to confirm in the portal when the job is done. */
  @Column({ name: 'needs_confirmation', type: 'boolean', default: true })
  needsConfirmation!: boolean;

  @Column({ name: 'done_at', type: 'timestamptz', nullable: true })
  doneAt!: Date | null;

  @Column({ name: 'answered_at', type: 'timestamptz', nullable: true })
  answeredAt!: Date | null;

  @Column({
    name: 'customer_note',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  customerNote!: string | null;
}
