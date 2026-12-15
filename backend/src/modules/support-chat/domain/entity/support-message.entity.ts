import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { SupportSide } from '../enum';

/** One message; the customer's carry the page and app version (29.07). */
@Entity('support_message')
@Index('idx_support_message_thread', ['threadId', 'createdAt'])
export class SupportMessage extends TenantOwnedEntity {
  @Column({ name: 'thread_id', type: 'uuid' })
  threadId!: string;

  @Column({ type: 'varchar', length: 10 })
  side!: SupportSide;

  @Column({ name: 'author_user_id', type: 'uuid' })
  authorUserId!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column({ name: 'page_path', type: 'varchar', length: 300, nullable: true })
  pagePath!: string | null;

  @Column({ name: 'app_version', type: 'varchar', length: 40, nullable: true })
  appVersion!: string | null;
}
