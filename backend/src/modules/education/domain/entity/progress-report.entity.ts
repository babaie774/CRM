import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../constant/education.constants';

/** A progress summary written for parents; seen only once published (22.15). */
@Entity('progress_report')
@Index('idx_progress_report_contact', ['tenantId', 'contactId'])
export class ProgressReport extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: TITLE_MAX_LENGTH })
  title!: string;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH })
  summary!: string;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH, nullable: true })
  recommendations!: string | null;

  @Column({ name: 'is_published', type: 'boolean', default: false })
  isPublished!: boolean;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt!: Date | null;

  @Column({ name: 'created_by_user_id', type: 'uuid', nullable: true })
  createdByUserId!: string | null;
}
