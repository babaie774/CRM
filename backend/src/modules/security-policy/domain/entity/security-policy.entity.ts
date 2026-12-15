import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** One row per organization: sign-in rule and how long logs are kept (12.09, 12.11). */
@Entity('security_policy')
@Index('uq_security_policy_tenant', ['tenantId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class SecurityPolicy extends TenantOwnedEntity {
  /** Owners and managers must turn on two-step sign-in. */
  @Column({
    name: 'require_two_factor_for_managers',
    type: 'boolean',
    default: false,
  })
  requireTwoFactorForManagers!: boolean;

  /** Security and change log rows older than this are deleted; null keeps them. */
  @Column({ name: 'audit_keep_days', type: 'int', nullable: true })
  auditKeepDays!: number | null;

  /** Sent SMS and message log rows older than this are deleted; null keeps them. */
  @Column({ name: 'message_keep_days', type: 'int', nullable: true })
  messageKeepDays!: number | null;
}
