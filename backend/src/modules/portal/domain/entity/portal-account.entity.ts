import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { PortalAccountStatus } from '../enum';

/** A customer's login to the portal; one per contact (21.02). */
@Entity('portal_account')
@Index('uq_portal_account_contact', ['tenantId', 'contactId'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
@Index('uq_portal_account_phone', ['tenantId', 'phone'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
@Index('uq_portal_account_invite', ['inviteTokenHash'], {
  unique: true,
  where: 'invite_token_hash IS NOT NULL',
})
export class PortalAccount extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  /** Normalised mobile number, the login name. */
  @Column({ type: 'varchar', length: 20 })
  phone!: string;

  @Column({ type: 'varchar', length: 10, default: PortalAccountStatus.INVITED })
  status!: PortalAccountStatus;

  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 200,
    nullable: true,
    select: false,
  })
  passwordHash!: string | null;

  @Column({
    name: 'invite_token_hash',
    type: 'varchar',
    length: 64,
    nullable: true,
    select: false,
  })
  inviteTokenHash!: string | null;

  @Column({ name: 'invite_expires_at', type: 'timestamptz', nullable: true })
  inviteExpiresAt!: Date | null;

  @Column({
    name: 'reset_code_hash',
    type: 'varchar',
    length: 64,
    nullable: true,
    select: false,
  })
  resetCodeHash!: string | null;

  @Column({ name: 'reset_expires_at', type: 'timestamptz', nullable: true })
  resetExpiresAt!: Date | null;

  @Column({ name: 'reset_attempts', type: 'smallint', default: 0 })
  resetAttempts!: number;

  @Column({ name: 'failed_logins', type: 'smallint', default: 0 })
  failedLogins!: number;

  @Column({ name: 'locked_until', type: 'timestamptz', nullable: true })
  lockedUntil!: Date | null;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  lastLoginAt!: Date | null;

  @Column({ name: 'invited_by_user_id', type: 'uuid' })
  invitedByUserId!: string;
}
