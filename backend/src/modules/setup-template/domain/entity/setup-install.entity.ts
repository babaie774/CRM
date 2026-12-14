import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import {
  IndustryKey,
  SetupSampleRef,
} from '@modules/base/setup/domain/interface';

import { Column, Entity, Index } from 'typeorm';

/** A ready-made setup installed in a business (11.13). */
@Entity({ name: 'setup_install' })
@Index('uq_setup_install_tenant_industry', ['tenantId', 'industry'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class SetupInstall extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  industry!: IndustryKey;

  @Column({ name: 'with_samples', type: 'boolean' })
  withSamples!: boolean;

  /** What each part added, e.g. { fields: 4, templates: 3 }. */
  @Column({ type: 'jsonb', default: () => "'{}'" })
  counts!: Record<string, number>;

  /** Parts that failed; the rest stay installed. */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  failed!: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  samples!: SetupSampleRef[];

  @Column({ name: 'samples_removed_at', type: 'timestamptz', nullable: true })
  samplesRemovedAt!: Date | null;

  @Column({ name: 'installed_by', type: 'uuid' })
  installedBy!: string;
}
