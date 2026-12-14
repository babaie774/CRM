import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/**
 * One message on a ticket (20.06). An internal note is staff-only and never
 * shown to the customer (20.10).
 */
@Entity('ticket_message')
@Index('idx_ticket_message_ticket', ['tenantId', 'ticketId', 'createdAt'])
export class TicketMessage extends TenantOwnedEntity {
  @Column({ name: 'ticket_id', type: 'uuid' })
  ticketId!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column({ name: 'is_internal', type: 'boolean', default: false })
  isInternal!: boolean;

  /** null when the customer wrote it (portal, later). */
  @Column({ name: 'author_user_id', type: 'uuid', nullable: true })
  authorUserId!: string | null;
}
