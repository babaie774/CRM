import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { MonitoredService } from '../enum';

/** When the managers were last told about a failing service (16.10). */
@Entity('service_alert')
@Index('uq_service_alert', ['tenantId', 'service'], { unique: true })
export class ServiceAlert extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  service!: MonitoredService;

  @Column({ name: 'alerted_at', type: 'timestamptz' })
  alertedAt!: Date;
}
