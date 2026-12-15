import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  NAME_MAX_LENGTH,
  SHORT_TEXT_MAX_LENGTH,
} from '../constant/education.constants';

/** A mock exam result: percent and level score (22.02). */
@Entity('exam_result')
@Index('idx_exam_result_contact', ['tenantId', 'contactId', 'takenOn'])
export class ExamResult extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'exam_name', type: 'varchar', length: NAME_MAX_LENGTH })
  examName!: string;

  @Column({ name: 'taken_on', type: 'date' })
  takenOn!: string;

  /** Overall percent, -33.33 to 100. */
  @Column({ type: 'numeric', precision: 6, scale: 2, nullable: true })
  score!: string | null;

  @Column({ type: 'int', nullable: true })
  level!: number | null;

  @Column({ type: 'varchar', length: SHORT_TEXT_MAX_LENGTH, nullable: true })
  note!: string | null;
}
