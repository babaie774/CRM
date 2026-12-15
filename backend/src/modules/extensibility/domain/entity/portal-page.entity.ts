import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { PortalBlockType } from '../enum';

export interface PortalBlock {
  type: PortalBlockType;
  title: string;
  /** TEXT: the text shown. */
  text: string | null;
  /** RECORDS and REQUEST_FORM: the object type key. */
  typeKey: string | null;
}

/** A customer portal page built from blocks, per industry (24.11). */
@Entity('portal_page')
@Index('uq_portal_page_tenant_key', ['tenantId', 'key'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class PortalPage extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 40 })
  key!: string;

  @Column({ type: 'varchar', length: 80 })
  title!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  blocks!: PortalBlock[];

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_published', type: 'boolean', default: false })
  isPublished!: boolean;

  @Column({ name: 'package_key', type: 'varchar', length: 20, nullable: true })
  packageKey!: string | null;

  @Column({ type: 'int', default: 1 })
  version!: number;
}
