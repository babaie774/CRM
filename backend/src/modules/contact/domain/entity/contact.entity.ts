import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  ContactRole,
  ContactType,
  LifecycleStage,
  MessengerApp,
} from '../enum';

export interface ContactMessenger {
  app: MessengerApp;
  handle: string;
}

/** A person or an organisation (01.01, 01.02). */
@Entity('contact')
@Index('idx_contact_tenant_primary_phone', ['tenantId', 'primaryPhone'])
@Index('idx_contact_tenant_owner', ['tenantId', 'ownerUserId'])
@Index('idx_contact_tenant_org', ['tenantId', 'organizationId'])
@Index('idx_contact_tenant_stage', ['tenantId', 'lifecycleStage', 'createdAt'])
export class Contact extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  type!: ContactType;

  @Column({ type: 'varchar', length: 160 })
  name!: string;

  /** For a person: the organisation they work for. */
  @Column({ name: 'organization_id', type: 'uuid', nullable: true })
  organizationId!: string | null;

  @Column({ name: 'job_title', type: 'varchar', length: 80, nullable: true })
  jobTitle!: string | null;

  /** First phone, normalised; used for duplicate checks (01.08). */
  @Column({
    name: 'primary_phone',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  primaryPhone!: string | null;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  phones!: string[];

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  emails!: string[];

  @Column({ type: 'varchar', length: 60, nullable: true })
  city!: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  address!: string | null;

  @Column({ name: 'national_id', type: 'varchar', length: 20, nullable: true })
  nationalId!: string | null;

  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate!: string | null;

  /** Lead source (02): website, instagram, referral, ... */
  @Column({ type: 'varchar', length: 60, nullable: true })
  source!: string | null;

  @Column({
    name: 'lifecycle_stage',
    type: 'varchar',
    length: 20,
    default: LifecycleStage.LEAD,
  })
  lifecycleStage!: LifecycleStage;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  tags!: string[];

  /** Customer, employee, supplier or partner, at the same time if needed (23.06). */
  @Column({ type: 'text', array: true, default: () => "'{customer}'" })
  roles!: ContactRole[];

  /** Messenger user names or IDs beside the phones and emails (01.03). */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  messengers!: ContactMessenger[];

  @Column({ name: 'owner_user_id', type: 'uuid', nullable: true })
  ownerUserId!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  /** Marketing consent and do-not-contact flag (01.14). */
  @Column({ name: 'has_marketing_consent', type: 'boolean', default: false })
  hasMarketingConsent!: boolean;

  @Column({ name: 'is_do_not_contact', type: 'boolean', default: false })
  isDoNotContact!: boolean;

  @Column({ name: 'last_activity_at', type: 'timestamptz', nullable: true })
  lastActivityAt!: Date | null;

  /** Set when this contact was merged into another one (01.09). */
  @Column({ name: 'merged_into_id', type: 'uuid', nullable: true })
  mergedIntoId!: string | null;
}
