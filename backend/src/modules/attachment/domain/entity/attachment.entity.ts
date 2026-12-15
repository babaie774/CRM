import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { AttachmentVisibility } from '../enum';

/** A file on any record: contact, deal, invoice, ticket, order (15.12). */
@Entity('attachment')
@Index('idx_attachment_tenant_record', [
  'tenantId',
  'relatedType',
  'relatedId',
  'createdAt',
])
export class Attachment extends TenantOwnedEntity {
  @Column({ name: 'related_type', type: 'varchar', length: 30 })
  relatedType!: string;

  @Column({ name: 'related_id', type: 'uuid' })
  relatedId!: string;

  @Column({ name: 'file_name', type: 'varchar', length: 200 })
  fileName!: string;

  @Column({ name: 'mime_type', type: 'varchar', length: 120 })
  mimeType!: string;

  @Column({ name: 'size_bytes', type: 'int' })
  sizeBytes!: number;

  /** Path inside the upload folder: <tenantId>/<random uuid>. */
  @Column({ name: 'storage_key', type: 'varchar', length: 120 })
  storageKey!: string;

  @Column({ type: 'varchar', length: 10, default: AttachmentVisibility.TEAM })
  visibility!: AttachmentVisibility;

  /** Null when the customer sent the file from the portal. */
  @Column({ name: 'uploaded_by_user_id', type: 'uuid', nullable: true })
  uploadedByUserId!: string | null;

  @Column({ name: 'uploaded_by_contact_id', type: 'uuid', nullable: true })
  uploadedByContactId!: string | null;

  /** Published to the customer portal of the contact it belongs to (21.11). */
  @Column({ name: 'is_portal_visible', type: 'boolean', default: false })
  isPortalVisible!: boolean;
}
