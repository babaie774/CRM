import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  PORTAL_NOTICE_BODY_MAX_LENGTH,
  PORTAL_NOTICE_TITLE_MAX_LENGTH,
  PortalNoticeKind,
} from '../constant';

/** A notice a customer sees in the portal: new plan, upcoming session, a reply (21.08). */
@Entity('portal_notice')
@Index('idx_portal_notice_contact', ['tenantId', 'contactId', 'createdAt'])
export class PortalNotice extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: 30 })
  kind!: PortalNoticeKind;

  @Column({ type: 'varchar', length: PORTAL_NOTICE_TITLE_MAX_LENGTH })
  title!: string;

  @Column({
    type: 'varchar',
    length: PORTAL_NOTICE_BODY_MAX_LENGTH,
    nullable: true,
  })
  body!: string | null;

  /** Portal path to open, e.g. /portal/education. */
  @Column({ type: 'varchar', length: 200, nullable: true })
  link!: string | null;

  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  readAt!: Date | null;
}
