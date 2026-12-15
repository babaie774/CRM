import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { KB_CATEGORY_NAME_MAX_LENGTH } from '../constant';

/** A group of help articles (20.09). */
@Entity('kb_category')
@Index('idx_kb_category_tenant', ['tenantId', 'sortOrder'])
export class KbCategory extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: KB_CATEGORY_NAME_MAX_LENGTH })
  name!: string;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;
}
