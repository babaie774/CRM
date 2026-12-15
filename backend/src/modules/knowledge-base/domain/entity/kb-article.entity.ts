import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { KB_TITLE_MAX_LENGTH } from '../constant';

/** An answer to a common question; published ones are searchable in the portal (20.09). */
@Entity('kb_article')
@Index('idx_kb_article_tenant', ['tenantId', 'categoryId', 'updatedAt'])
export class KbArticle extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: KB_TITLE_MAX_LENGTH })
  title!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId!: string | null;

  @Column({ type: 'text', array: true, default: '{}' })
  tags!: string[];

  /** Customers can find it in the portal. */
  @Column({ name: 'is_published', type: 'boolean', default: false })
  isPublished!: boolean;

  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount!: number;

  @Column({ name: 'updated_by_user_id', type: 'uuid', nullable: true })
  updatedByUserId!: string | null;
}
