import {
  LeadRoutingMember,
  LeadRoutingRule,
  LeadRoutingSettings,
  LeadScoreRule,
} from '../entity';

export interface LeadRoutingMemberRepositoryPort {
  findAll(): Promise<LeadRoutingMember[]>;
  findByUserId(userId: string): Promise<LeadRoutingMember | null>;
  count(): Promise<number>;
  create(values: Partial<LeadRoutingMember>): Promise<LeadRoutingMember>;
  save(member: LeadRoutingMember): Promise<LeadRoutingMember>;
  remove(id: string): Promise<void>;
}

export const LEAD_ROUTING_MEMBER_REPOSITORY_TOKEN = Symbol(
  'LEAD_ROUTING_MEMBER_REPOSITORY_TOKEN'
);

export interface LeadRoutingRuleRepositoryPort {
  findAll(): Promise<LeadRoutingRule[]>;
  findById(id: string): Promise<LeadRoutingRule | null>;
  count(): Promise<number>;
  create(values: Partial<LeadRoutingRule>): Promise<LeadRoutingRule>;
  save(rule: LeadRoutingRule): Promise<LeadRoutingRule>;
  setCursor(id: string, userId: string): Promise<void>;
  remove(id: string): Promise<void>;
}

export const LEAD_ROUTING_RULE_REPOSITORY_TOKEN = Symbol(
  'LEAD_ROUTING_RULE_REPOSITORY_TOKEN'
);

export interface LeadRoutingSettingsRepositoryPort {
  find(): Promise<LeadRoutingSettings | null>;
  upsert(values: Partial<LeadRoutingSettings>): Promise<LeadRoutingSettings>;
  /** Worker only: every tenant with the job switched on. */
  findAllWithReclaim(): Promise<LeadRoutingSettings[]>;
  findAllWithReactivation(): Promise<LeadRoutingSettings[]>;
}

export const LEAD_ROUTING_SETTINGS_REPOSITORY_TOKEN = Symbol(
  'LEAD_ROUTING_SETTINGS_REPOSITORY_TOKEN'
);

export interface LeadScoreRuleRepositoryPort {
  findAll(): Promise<LeadScoreRule[]>;
  findById(id: string): Promise<LeadScoreRule | null>;
  count(): Promise<number>;
  create(values: Partial<LeadScoreRule>): Promise<LeadScoreRule>;
  save(rule: LeadScoreRule): Promise<LeadScoreRule>;
  remove(id: string): Promise<void>;
}

export const LEAD_SCORE_RULE_REPOSITORY_TOKEN = Symbol(
  'LEAD_SCORE_RULE_REPOSITORY_TOKEN'
);
