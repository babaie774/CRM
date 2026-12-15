import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { SavedFilterScope } from '../enum';

/**
 * A named set of list filters, e.g. "my follow-ups today" (15.04). The
 * query is the list page's URL parameters; a shared filter shows for the
 * whole team.
 */
@Entity('saved_filter')
@Index('idx_saved_filter_tenant_scope', ['tenantId', 'scope'])
export class SavedFilter extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  scope!: SavedFilterScope;

  @Column({ type: 'varchar', length: 60 })
  name!: string;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  query!: Record<string, string>;

  @Column({ name: 'is_shared', type: 'boolean', default: false })
  isShared!: boolean;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;
}
