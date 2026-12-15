import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import { LeadStatus } from '@modules/lead/domain/enum';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
  LeadSnapshot,
} from '@modules/lead/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { LEAD_ROUTING_MESSAGES } from '../../domain/constant';
import {
  LEAD_ROUTING_MEMBER_REPOSITORY_TOKEN,
  LEAD_ROUTING_RULE_REPOSITORY_TOKEN,
  LEAD_SCORE_RULE_REPOSITORY_TOKEN,
  LeadRoutingMemberRepositoryPort,
  LeadRoutingRuleRepositoryPort,
  LeadScoreRuleRepositoryPort,
} from '../../domain/interface';
import {
  eligibleMembers,
  pickMember,
  ruleMatches,
  scoreLead,
} from '../../domain/util';

/** Gives a new lead to an expert by the first matching rule, and scores leads. */
@Injectable()
export class LeadRouterService {
  constructor(
    @Inject(LEAD_ROUTING_RULE_REPOSITORY_TOKEN)
    private readonly rules: LeadRoutingRuleRepositoryPort,
    @Inject(LEAD_ROUTING_MEMBER_REPOSITORY_TOKEN)
    private readonly members: LeadRoutingMemberRepositoryPort,
    @Inject(LEAD_SCORE_RULE_REPOSITORY_TOKEN)
    private readonly scoreRules: LeadScoreRuleRepositoryPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  /** Leaves it in the queue when nothing matches or everyone is full. */
  async route(lead: LeadSnapshot): Promise<string | null> {
    if (lead.ownerUserId || lead.status === LeadStatus.NEEDS_REVIEW)
      return null;
    const rule = (await this.rules.findAll()).find(item =>
      ruleMatches(item, lead)
    );
    if (!rule) return null;
    const active = await this.activeUserIds(rule.memberUserIds);
    const members = new Map(
      (await this.members.findAll())
        .filter(member => active.has(member.userId))
        .map(member => [member.userId, member])
    );
    const loads = await this.leads.countOpenByOwners([...members.keys()]);
    const userId = pickMember(
      rule,
      eligibleMembers(rule, members, lead, loads),
      loads
    );
    if (!userId) return null;
    await this.leads.assignBySystem(
      lead.id,
      userId,
      `${LEAD_ROUTING_MESSAGES.ROUTED_NOTE} «${rule.name}»`
    );
    await this.rules.setCursor(rule.id, userId);
    return userId;
  }

  /** Writes the auto score when the tenant has scoring rules (04.08). */
  async score(lead: LeadSnapshot): Promise<void> {
    const rules = await this.scoreRules.findAll();
    if (!rules.length) return;
    await this.leads.setAutoScore(lead.id, scoreLead(rules, lead));
  }

  private async activeUserIds(userIds: string[]): Promise<Set<string>> {
    const checks = await Promise.all(
      userIds.map(
        async id => [id, await this.users.isActiveMember(id)] as const
      )
    );
    return new Set(checks.filter(([, isActive]) => isActive).map(([id]) => id));
  }
}
