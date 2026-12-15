import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { AiInsightKind, AiReviewStatus, AiSubjectType } from '../enum';
import type { AiOutput, Evidence } from '../interface/ai.types';

/**
 * One AI output with the evidence it used and a person's review: accepted,
 * edited (the edit wins) or rejected (14.01–14.04, 14.07–14.09).
 */
@Entity('ai_insight')
@Index('idx_ai_insight_subject', [
  'tenantId',
  'subjectType',
  'subjectId',
  'createdAt',
])
@Index('idx_ai_insight_kind', ['tenantId', 'kind', 'createdAt'])
export class AiInsight extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  kind!: AiInsightKind;

  @Column({ name: 'subject_type', type: 'varchar', length: 12 })
  subjectType!: AiSubjectType;

  @Column({ name: 'subject_id', type: 'uuid', nullable: true })
  subjectId!: string | null;

  /** The manager's question for a report answer (14.08). */
  @Column({ type: 'text', nullable: true })
  question!: string | null;

  @Column({ type: 'jsonb' })
  output!: AiOutput;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  evidence!: Evidence[];

  /** Plain text for search: the transcript, or the main text of the output. */
  @Column({ name: 'search_text', type: 'text', default: '' })
  searchText!: string;

  @Column({ type: 'varchar', length: 100 })
  model!: string;

  @Column({ type: 'varchar', length: 12, default: AiReviewStatus.DRAFT })
  status!: AiReviewStatus;

  @Column({ name: 'edited_output', type: 'jsonb', nullable: true })
  editedOutput!: AiOutput | null;

  @Column({ name: 'review_note', type: 'varchar', length: 500, nullable: true })
  reviewNote!: string | null;

  @Column({ name: 'reviewed_by_user_id', type: 'uuid', nullable: true })
  reviewedByUserId!: string | null;

  @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
  reviewedAt!: Date | null;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId!: string;

  /** Follow-up task made from an accepted next step (14.03). */
  @Column({ name: 'task_id', type: 'uuid', nullable: true })
  taskId!: string | null;
}
