import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { ThreadAuthor } from '../enum';

/** A message under a record (a job, a document request, a study plan) (25.25). */
@Entity('record_message')
@Index('ix_record_message_record', ['tenantId', 'relatedType', 'relatedId'])
export class RecordMessage extends TenantOwnedEntity {
  @Column({ name: 'related_type', type: 'varchar', length: 30 })
  relatedType!: string;

  @Column({ name: 'related_id', type: 'uuid' })
  relatedId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: 10 })
  author!: ThreadAuthor;

  @Column({ name: 'author_user_id', type: 'uuid', nullable: true })
  authorUserId!: string | null;

  @Column({ type: 'varchar', length: 2000 })
  body!: string;
}
