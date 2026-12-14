import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { TicketChannel, TicketPriority, TicketStatus } from '../enum';

/** A structured service request in the support queue (20.01, 20.02). */
@Entity('ticket')
@Index('uq_ticket_tenant_number', ['tenantId', 'number'], { unique: true })
@Index('idx_ticket_tenant_status', ['tenantId', 'status', 'resolveDueAt'])
@Index('idx_ticket_tenant_assignee', ['tenantId', 'assigneeUserId', 'status'])
@Index('idx_ticket_tenant_contact', ['tenantId', 'contactId'])
export class Ticket extends TenantOwnedEntity {
  /** Per-tenant running number shown to the customer. */
  @Column({ type: 'int' })
  number!: number;

  @Column({ type: 'varchar', length: 200 })
  subject!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 20, default: TicketStatus.OPEN })
  status!: TicketStatus;

  @Column({ type: 'varchar', length: 10, default: TicketPriority.NORMAL })
  priority!: TicketPriority;

  @Column({ type: 'varchar', length: 12, default: TicketChannel.PHONE })
  channel!: TicketChannel;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId!: string | null;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  /** null = in the shared queue, not yet picked up. */
  @Column({ name: 'assignee_user_id', type: 'uuid', nullable: true })
  assigneeUserId!: string | null;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId!: string;

  @Column({ name: 'first_response_due_at', type: 'timestamptz' })
  firstResponseDueAt!: Date;

  @Column({ name: 'resolve_due_at', type: 'timestamptz' })
  resolveDueAt!: Date;

  @Column({ name: 'first_responded_at', type: 'timestamptz', nullable: true })
  firstRespondedAt!: Date | null;

  @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true })
  resolvedAt!: Date | null;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt!: Date | null;

  /** How many times it was escalated, by hand or by the SLA job (20.05). */
  @Column({ name: 'escalation_level', type: 'int', default: 0 })
  escalationLevel!: number;

  /** Set when the SLA job has warned managers; cleared on a new due time. */
  @Column({ name: 'breach_alerted_at', type: 'timestamptz', nullable: true })
  breachAlertedAt!: Date | null;

  /** 1 to 5 after the service (20.07). */
  @Column({ name: 'satisfaction_score', type: 'smallint', nullable: true })
  satisfactionScore!: number | null;

  @Column({ name: 'satisfaction_comment', type: 'text', nullable: true })
  satisfactionComment!: string | null;

  /** Why the customer was unhappy or left (20.08). */
  @Column({
    name: 'dissatisfaction_reason',
    type: 'varchar',
    length: 300,
    nullable: true,
  })
  dissatisfactionReason!: string | null;
}
