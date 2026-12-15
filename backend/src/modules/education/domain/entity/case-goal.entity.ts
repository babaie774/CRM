import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  MONTH_LENGTH,
  TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../constant/education.constants';
import { GoalStatus } from '../enum';

/** A monthly goal of the success plan (25.21). */
@Entity('case_goal')
@Index('idx_case_goal_case', ['tenantId', 'caseId', 'month'])
export class CaseGoal extends TenantOwnedEntity {
  @Column({ name: 'case_id', type: 'uuid' })
  caseId!: string;

  /** YYYY-MM. */
  @Column({ type: 'char', length: MONTH_LENGTH })
  month!: string;

  @Column({ type: 'varchar', length: TITLE_MAX_LENGTH })
  title!: string;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH, nullable: true })
  actions!: string | null;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH, nullable: true })
  result!: string | null;

  @Column({ type: 'varchar', length: 12, default: GoalStatus.OPEN })
  status!: GoalStatus;
}
