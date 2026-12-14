import { RoleType } from '@modules/base/auth/domain/enum';
import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { ApprovalDecision, ApprovalStatus } from '../enum';

export interface ApprovalStep {
  label: string;
  /** Anyone with this role decides; OWNER also covers MANAGER steps. */
  role: RoleType | null;
  /** Or exactly this user. */
  userId: string | null;
}

export interface ApprovalDecisionEntry {
  step: number;
  userId: string;
  decision: ApprovalDecision;
  note: string | null;
  at: string;
}

/** A chain of approvers, e.g. supervisor then finance manager (24.07). */
@Entity('approval_flow')
@Index('uq_approval_flow_tenant_key', ['tenantId', 'key'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class ApprovalFlow extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 40 })
  key!: string;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  steps!: ApprovalStep[];

  /** Requests at or below this amount (rials) skip the chain; null = never. */
  @Column({ name: 'auto_approve_below', type: 'bigint', nullable: true })
  autoApproveBelow!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'package_key', type: 'varchar', length: 20, nullable: true })
  packageKey!: string | null;

  @Column({ type: 'int', default: 1 })
  version!: number;
}

@Entity('approval_request')
@Index('ix_approval_request_status', ['tenantId', 'status', 'createdAt'])
export class ApprovalRequest extends TenantOwnedEntity {
  @Column({ name: 'flow_id', type: 'uuid' })
  flowId!: string;

  @Column({ name: 'flow_key', type: 'varchar', length: 40 })
  flowKey!: string;

  @Column({ type: 'varchar', length: 160 })
  title!: string;

  /** What the request is about, e.g. "discount_code" and its id. */
  @Column({ name: 'subject_kind', type: 'varchar', length: 40, nullable: true })
  subjectKind!: string | null;

  @Column({ name: 'subject_id', type: 'uuid', nullable: true })
  subjectId!: string | null;

  @Column({ type: 'bigint', nullable: true })
  amount!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note!: string | null;

  @Column({ type: 'varchar', length: 20 })
  status!: ApprovalStatus;

  /** The steps as they were when the request started. */
  @Column({ type: 'jsonb' })
  steps!: ApprovalStep[];

  @Column({ name: 'current_step', type: 'int', default: 0 })
  currentStep!: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  decisions!: ApprovalDecisionEntry[];

  @Column({ name: 'requested_by', type: 'uuid' })
  requestedBy!: string;

  @Column({ name: 'decided_at', type: 'timestamptz', nullable: true })
  decidedAt!: Date | null;
}
