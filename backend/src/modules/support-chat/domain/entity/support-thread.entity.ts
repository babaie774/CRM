import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { SupportThreadStatus } from '../enum';

/** A conversation of a business user with the vendor's support team (29.07). */
@Entity('support_thread')
@Index('idx_support_thread_user', ['tenantId', 'userId', 'lastMessageAt'])
@Index('idx_support_thread_status', ['status', 'lastMessageAt'])
export class SupportThread extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'user_name', type: 'varchar', length: 120, nullable: true })
  userName!: string | null;

  @Column({ type: 'varchar', length: 120 })
  subject!: string;

  @Column({ type: 'varchar', length: 12, default: SupportThreadStatus.OPEN })
  status!: SupportThreadStatus;

  @Column({ name: 'last_message_at', type: 'timestamptz' })
  lastMessageAt!: Date;

  @Column({ name: 'is_unread_by_customer', type: 'boolean', default: false })
  isUnreadByCustomer!: boolean;

  @Column({ name: 'is_unread_by_vendor', type: 'boolean', default: true })
  isUnreadByVendor!: boolean;
}
