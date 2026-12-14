import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { SegmentCondition } from '../interface/marketing-automation.types';

/** A smart group: contacts matching every condition, worked out when used (01.07). */
@Entity('contact_segment')
@Index('idx_contact_segment_tenant', ['tenantId'])
export class ContactSegment extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  conditions!: SegmentCondition[];
}
