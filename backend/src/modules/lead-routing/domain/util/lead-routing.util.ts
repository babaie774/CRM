import { LeadRoutingMember, LeadRoutingRule } from '../entity';
import { RoutingStrategy } from '../enum';
import { RoutableLead } from '../interface';

const same = (a: string, b: string): boolean =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

const listHas = (list: string[], value: string | null): boolean =>
  !list.length || (value !== null && list.some(item => same(item, value)));

/** Every filter the rule sets matches the lead; an empty filter is "any". */
export const ruleMatches = (
  rule: LeadRoutingRule,
  lead: RoutableLead
): boolean =>
  rule.isActive &&
  listHas(rule.sources, lead.source) &&
  (!rule.campaignIds.length ||
    (lead.campaignId !== null && rule.campaignIds.includes(lead.campaignId))) &&
  listHas(rule.cities, lead.city);

/**
 * Experts of the rule, in turn order, who are available, under their cap
 * (03.06) and, when the rule asks, cover the lead's topic and city. A lead
 * with no topic or city is not narrowed by it; an expert with no skills or
 * cities listed covers all.
 */
export const eligibleMembers = (
  rule: LeadRoutingRule,
  members: Map<string, LeadRoutingMember>,
  lead: RoutableLead,
  loads: Map<string, number>
): string[] =>
  rule.memberUserIds.filter(userId => {
    const member = members.get(userId);
    if (!member?.isAvailable) return false;
    const load = loads.get(userId) ?? 0;
    if (member.maxActiveLeads !== null && load >= member.maxActiveLeads) {
      return false;
    }
    if (
      rule.isSkillMatched &&
      lead.topic &&
      !listHas(member.skills, lead.topic)
    ) {
      return false;
    }
    return !(
      rule.isCityMatched &&
      lead.city &&
      !listHas(member.cities, lead.city)
    );
  });

/** Round robin (03.02) or the fewest open leads, ties in turn order (03.03). */
export const pickMember = (
  rule: LeadRoutingRule,
  eligible: string[],
  loads: Map<string, number>
): string | null => {
  if (!eligible.length) return null;
  if (rule.strategy === RoutingStrategy.ROUND_ROBIN) {
    const lastIndex = rule.lastUserId
      ? rule.memberUserIds.indexOf(rule.lastUserId)
      : -1;
    const after = eligible.find(
      id => rule.memberUserIds.indexOf(id) > lastIndex
    );
    return after ?? eligible[0];
  }
  const lowest = Math.min(...eligible.map(id => loads.get(id) ?? 0));
  return eligible.find(id => (loads.get(id) ?? 0) === lowest) ?? null;
};
