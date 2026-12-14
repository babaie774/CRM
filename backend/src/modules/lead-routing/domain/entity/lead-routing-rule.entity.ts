import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { RoutingStrategy } from '../enum';

/**
 * Which new leads go to which experts and how. The first active rule, by
 * priority, whose filters all match the lead decides (03.02–03.05).
 */
@Entity('lead_routing_rule')
@Index('idx_lead_routing_rule_tenant', ['tenantId', 'priority'])
export class LeadRoutingRule extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  /** Lower runs first. */
  @Column({ type: 'int', default: 0 })
  priority!: number;

  /** Empty = any. */
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  sources!: string[];

  @Column({
    name: 'campaign_ids',
    type: 'uuid',
    array: true,
    default: () => "'{}'",
  })
  campaignIds!: string[];

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  cities!: string[];

  @Column({ type: 'varchar', length: 16 })
  strategy!: RoutingStrategy;

  /** Experts in turn order. */
  @Column({
    name: 'member_user_ids',
    type: 'uuid',
    array: true,
    default: () => "'{}'",
  })
  memberUserIds!: string[];

  /** Only experts whose skills include the lead topic (03.04). */
  @Column({ name: 'is_skill_matched', type: 'boolean', default: false })
  isSkillMatched!: boolean;

  /** Only experts who cover the lead city (03.05). */
  @Column({ name: 'is_city_matched', type: 'boolean', default: false })
  isCityMatched!: boolean;

  /** Round-robin cursor: who got the last lead. */
  @Column({ name: 'last_user_id', type: 'uuid', nullable: true })
  lastUserId!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
