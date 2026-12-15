import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { DocTemplateKind } from '../enum';

/** A printable document with {{fields}} filled from one record (25.01). */
@Entity('doc_template')
@Index('ix_doc_template_kind', ['tenantId', 'kind'])
export class DocTemplate extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  kind!: DocTemplateKind;

  @Column({ type: 'text' })
  body!: string;

  @Column({ name: 'logo_data', type: 'text', nullable: true })
  logoData!: string | null;

  /** The one offered first on a record's print menu. */
  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault!: boolean;
}
