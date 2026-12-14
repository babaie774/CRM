import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { SHORT_TEXT_MAX_LENGTH } from '../constant/education.constants';
import { ServiceKind, ServiceStatus } from '../enum';

/** One promised service given, cancelled or made up (19.06, 19.07, 19.10). */
@Entity('case_service')
@Index('idx_case_service_case', ['tenantId', 'caseId', 'deliveredOn'])
export class CaseService extends TenantOwnedEntity {
  @Column({ name: 'case_id', type: 'uuid' })
  caseId!: string;

  @Column({ type: 'varchar', length: 12 })
  kind!: ServiceKind;

  @Column({ type: 'varchar', length: 24 })
  status!: ServiceStatus;

  @Column({ name: 'delivered_on', type: 'date' })
  deliveredOn!: string;

  /** For a compensation: the cancelled service it makes up for. */
  @Column({ name: 'compensates_id', type: 'uuid', nullable: true })
  compensatesId!: string | null;

  @Column({ type: 'varchar', length: SHORT_TEXT_MAX_LENGTH, nullable: true })
  note!: string | null;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId!: string | null;
}
