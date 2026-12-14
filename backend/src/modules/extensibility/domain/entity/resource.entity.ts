import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { BookingStatus, ResourceKind } from '../enum';

/** A person, room or piece of equipment that can be booked (24.10). */
@Entity('shared_resource')
export class SharedResource extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  kind!: ResourceKind;

  /** For a person: the user account. */
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}

/** One booking that holds several resources at once (24.10). */
@Entity('resource_booking')
@Index('ix_resource_booking_time', ['tenantId', 'startsAt'])
export class ResourceBooking extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  startsAt!: Date;

  @Column({ name: 'ends_at', type: 'timestamptz' })
  endsAt!: Date;

  @Column({ name: 'resource_ids', type: 'uuid', array: true })
  resourceIds!: string[];

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  @Column({ type: 'varchar', length: 20 })
  status!: BookingStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes!: string | null;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;
}
