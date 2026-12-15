import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { TaskPriority, TaskRecurrence, TaskStatus } from '../enum';

/** A follow-up with a due time (07.01). */
@Entity('task')
@Index('idx_task_tenant_assignee_due', [
  'tenantId',
  'assigneeUserId',
  'status',
  'dueAt',
])
@Index('idx_task_tenant_contact', ['tenantId', 'contactId'])
@Index('idx_task_tenant_related', ['tenantId', 'relatedType', 'relatedId'])
@Index('idx_task_remind', ['remindAt'], {
  where: 'reminder_sent_at IS NULL AND deleted_at IS NULL',
})
export class Task extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'due_at', type: 'timestamptz' })
  dueAt!: Date;

  /** When to remind the assignee (07.02); null = no reminder. */
  @Column({ name: 'remind_at', type: 'timestamptz', nullable: true })
  remindAt!: Date | null;

  @Column({ name: 'reminder_sent_at', type: 'timestamptz', nullable: true })
  reminderSentAt!: Date | null;

  @Column({ type: 'varchar', length: 10, default: TaskPriority.NORMAL })
  priority!: TaskPriority;

  @Column({ type: 'varchar', length: 12, default: TaskStatus.OPEN })
  status!: TaskStatus;

  @Column({ name: 'assignee_user_id', type: 'uuid' })
  assigneeUserId!: string;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId!: string;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  @Column({ name: 'related_type', type: 'varchar', length: 30, nullable: true })
  relatedType!: string | null;

  @Column({ name: 'related_id', type: 'uuid', nullable: true })
  relatedId!: string | null;

  @Column({ type: 'varchar', length: 10, default: TaskRecurrence.NONE })
  recurrence!: TaskRecurrence;

  /** First task of a repeating series; the next one is created on completion. */
  @Column({ name: 'series_id', type: 'uuid', nullable: true })
  seriesId!: string | null;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt!: Date | null;

  /** What happened (07.11). */
  @Column({ name: 'result_note', type: 'text', nullable: true })
  resultNote!: string | null;

  /** Overdue alert already sent to managers (07.12). */
  @Column({ name: 'escalated_at', type: 'timestamptz', nullable: true })
  escalatedAt!: Date | null;
}
