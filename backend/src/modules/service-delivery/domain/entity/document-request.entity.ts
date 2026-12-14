import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  DocumentItemKind,
  DocumentItemStatus,
  DocumentRequestStatus,
} from '../enum';

export interface DocumentItem {
  key: string;
  label: string;
  kind: DocumentItemKind;
  isRequired: boolean;
  status: DocumentItemStatus;
  textValue: string | null;
  attachmentId: string | null;
  fileName: string | null;
  reviewNote: string | null;
  sentAt: string | null;
}

/** Papers or answers the customer must send, with a review per item (25.29). */
@Entity('document_request')
@Index('ix_document_request_contact', ['tenantId', 'contactId'])
export class DocumentRequest extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @Column({ name: 'due_at', type: 'timestamptz', nullable: true })
  dueAt!: Date | null;

  @Column({ type: 'varchar', length: 12 })
  status!: DocumentRequestStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note!: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  items!: DocumentItem[];
}
