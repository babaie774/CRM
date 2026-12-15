import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** A kind of request with its own SLA (20.03, 20.04). */
@Entity('ticket_category')
@Index('uq_ticket_category_tenant_name', ['tenantId', 'name'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class TicketCategory extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  /** Hours until the first answer is due, at normal priority. */
  @Column({ name: 'response_hours', type: 'int' })
  responseHours!: number;

  /** Hours until the ticket must be resolved, at normal priority. */
  @Column({ name: 'resolve_hours', type: 'int' })
  resolveHours!: number;

  /** Default owner of new tickets in this category; null = unassigned queue. */
  @Column({ name: 'default_assignee_user_id', type: 'uuid', nullable: true })
  defaultAssigneeUserId!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
