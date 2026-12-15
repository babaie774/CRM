import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  SHORT_TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../constant/education.constants';
import { CaseStatus, CaseTier, CaseType } from '../enum';

/**
 * A service file of one person (19.01); a person may have several (19.02).
 * Its team (19.04) and monthly promises (19.05) live here.
 */
@Entity('service_case')
@Index('idx_service_case_contact', ['tenantId', 'contactId'])
@Index('idx_service_case_counselor', ['tenantId', 'counselorUserId', 'status'])
export class ServiceCase extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'case_type', type: 'varchar', length: 20 })
  caseType!: CaseType;

  @Column({ type: 'varchar', length: TITLE_MAX_LENGTH })
  title!: string;

  @Column({ type: 'varchar', length: 12, default: CaseStatus.ACTIVE })
  status!: CaseStatus;

  @Column({ type: 'varchar', length: 12, default: CaseTier.STANDARD })
  tier!: CaseTier;

  @Column({ name: 'counselor_user_id', type: 'uuid' })
  counselorUserId!: string;

  @Column({ name: 'assistant_user_id', type: 'uuid', nullable: true })
  assistantUserId!: string | null;

  @Column({ name: 'supervisor_user_id', type: 'uuid', nullable: true })
  supervisorUserId!: string | null;

  /** Intake answers by question (19.03); staff only, never in the portal. */
  @Column({ type: 'jsonb', default: () => "'{}'" })
  intake!: Record<string, string>;

  @Column({ name: 'sessions_per_month', type: 'int', default: 0 })
  sessionsPerMonth!: number;

  @Column({ name: 'follow_ups_per_month', type: 'int', default: 0 })
  followUpsPerMonth!: number;

  @Column({ name: 'starts_on', type: 'date' })
  startsOn!: string;

  @Column({ name: 'ends_on', type: 'date', nullable: true })
  endsOn!: string | null;

  @Column({ name: 'suspended_until', type: 'date', nullable: true })
  suspendedUntil!: string | null;

  @Column({
    name: 'close_reason',
    type: 'varchar',
    length: SHORT_TEXT_MAX_LENGTH,
    nullable: true,
  })
  closeReason!: string | null;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt!: Date | null;

  /** Day of the last missing-report alert, so one is made per gap (22.11). */
  @Column({ name: 'last_alert_on', type: 'date', nullable: true })
  lastAlertOn!: string | null;
}
