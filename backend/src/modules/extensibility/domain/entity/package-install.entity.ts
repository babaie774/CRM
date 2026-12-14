import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** An add-on package's content installed for one business (24.04). */
@Entity('package_install')
@Index('uq_package_install', ['tenantId', 'packageKey'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class PackageInstall extends TenantOwnedEntity {
  @Column({ name: 'package_key', type: 'varchar', length: 20 })
  packageKey!: string;

  @Column({ type: 'varchar', length: 20 })
  version!: string;

  @Column({ name: 'installed_by', type: 'uuid' })
  installedBy!: string;

  /** What the install created, by kind and key. */
  @Column({ type: 'jsonb', default: () => "'{}'" })
  contents!: Record<string, string[]>;
}
