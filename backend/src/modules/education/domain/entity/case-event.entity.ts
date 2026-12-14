import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { TEXT_MAX_LENGTH } from '../constant/education.constants';
import { CaseEventKind } from '../enum';

/** History of a file: team changes, pauses, renewals, checklists (19.08, 19.12, 22.10). */
@Entity('case_event')
@Index('idx_case_event_case', ['tenantId', 'caseId', 'createdAt'])
export class CaseEvent extends TenantOwnedEntity {
  @Column({ name: 'case_id', type: 'uuid' })
  caseId!: string;

  @Column({ type: 'varchar', length: 20 })
  kind!: CaseEventKind;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH, nullable: true })
  note!: string | null;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId!: string | null;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  data!: Record<string, unknown>;
}
