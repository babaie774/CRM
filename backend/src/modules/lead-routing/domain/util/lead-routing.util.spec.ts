import { LeadRoutingMember, LeadRoutingRule, LeadScoreRule } from '../entity';
import { RoutingStrategy, ScoreField, ScoreOperator } from '../enum';
import { RoutableLead } from '../interface';

import { eligibleMembers, pickMember, ruleMatches } from './lead-routing.util';
import { isValidScoreRule, scoreLead } from './lead-score.util';

const lead = (values: Partial<RoutableLead> = {}): RoutableLead => ({
  status: 'new',
  quality: 'unchecked',
  channel: 'form',
  source: 'instagram',
  campaignId: null,
  city: 'Tehran',
  topic: 'math',
  readiness: 'ready',
  timeframe: null,
  budget: 5_000_000,
  hasNeed: true,
  interestCount: 2,
  ...values,
});

const rule = (values: Partial<LeadRoutingRule> = {}): LeadRoutingRule =>
  Object.assign(new LeadRoutingRule(), {
    isActive: true,
    sources: [],
    campaignIds: [],
    cities: [],
    strategy: RoutingStrategy.ROUND_ROBIN,
    memberUserIds: ['a', 'b', 'c'],
    isSkillMatched: false,
    isCityMatched: false,
    lastUserId: null,
    ...values,
  });

const member = (
  userId: string,
  values: Partial<LeadRoutingMember> = {}
): [string, LeadRoutingMember] => [
  userId,
  Object.assign(new LeadRoutingMember(), {
    userId,
    skills: [],
    cities: [],
    maxActiveLeads: null,
    isAvailable: true,
    ...values,
  }),
];

describe('lead routing', () => {
  it('matches empty filters as any, and listed values case-insensitively', () => {
    expect(ruleMatches(rule(), lead())).toBe(true);
    expect(ruleMatches(rule({ sources: ['Instagram'] }), lead())).toBe(true);
    expect(ruleMatches(rule({ cities: ['Shiraz'] }), lead())).toBe(false);
    expect(ruleMatches(rule({ campaignIds: ['x'] }), lead())).toBe(false);
    expect(ruleMatches(rule({ isActive: false }), lead())).toBe(false);
  });

  it('drops unavailable, full, off-topic and out-of-city experts', () => {
    const members = new Map([
      member('a', { isAvailable: false }),
      member('b', { maxActiveLeads: 2, skills: ['math'], cities: ['Shiraz'] }),
      member('c', { skills: ['physics'], cities: ['Tehran'] }),
    ]);
    const loads = new Map([['b', 2]]);
    expect(eligibleMembers(rule(), members, lead(), loads)).toEqual(['c']);
    expect(
      eligibleMembers(
        rule({ isSkillMatched: true }),
        members,
        lead(),
        new Map()
      )
    ).toEqual(['b']);
    expect(
      eligibleMembers(rule({ isCityMatched: true }), members, lead(), new Map())
    ).toEqual(['c']);
  });

  it('takes turns after the cursor and wraps around', () => {
    expect(pickMember(rule(), ['a', 'b', 'c'], new Map())).toBe('a');
    expect(pickMember(rule({ lastUserId: 'a' }), ['a', 'c'], new Map())).toBe(
      'c'
    );
    expect(pickMember(rule({ lastUserId: 'c' }), ['a', 'b'], new Map())).toBe(
      'a'
    );
    expect(pickMember(rule(), [], new Map())).toBeNull();
  });

  it('gives the least loaded expert the lead', () => {
    const loads = new Map([
      ['a', 5],
      ['b', 1],
      ['c', 1],
    ]);
    expect(
      pickMember(
        rule({ strategy: RoutingStrategy.LEAST_LOADED }),
        ['a', 'b', 'c'],
        loads
      )
    ).toBe('b');
  });
});

describe('lead scoring', () => {
  const scoreRule = (values: Partial<LeadScoreRule>): LeadScoreRule =>
    Object.assign(new LeadScoreRule(), {
      isActive: true,
      value: null,
      ...values,
    });

  it('adds the points of every rule the lead meets', () => {
    const rules = [
      scoreRule({
        field: ScoreField.SOURCE,
        operator: ScoreOperator.EQUALS,
        value: 'INSTAGRAM',
        points: 10,
      }),
      scoreRule({
        field: ScoreField.BUDGET,
        operator: ScoreOperator.AT_LEAST,
        value: '1000000',
        points: 20,
      }),
      scoreRule({
        field: ScoreField.HAS_NEED,
        operator: ScoreOperator.IS_SET,
        points: 5,
      }),
      scoreRule({
        field: ScoreField.TIMEFRAME,
        operator: ScoreOperator.IS_SET,
        points: 7,
      }),
      scoreRule({
        field: ScoreField.CITY,
        operator: ScoreOperator.EQUALS,
        value: 'Tehran',
        points: -3,
        isActive: false,
      }),
    ];
    expect(scoreLead(rules, lead())).toBe(35);
  });

  it('checks operator and field fit', () => {
    expect(
      isValidScoreRule(ScoreField.BUDGET, ScoreOperator.AT_LEAST, '10')
    ).toBe(true);
    expect(
      isValidScoreRule(ScoreField.SOURCE, ScoreOperator.AT_LEAST, '10')
    ).toBe(false);
    expect(
      isValidScoreRule(ScoreField.BUDGET, ScoreOperator.EQUALS, '10')
    ).toBe(false);
    expect(isValidScoreRule(ScoreField.SOURCE, ScoreOperator.EQUALS, ' ')).toBe(
      false
    );
    expect(
      isValidScoreRule(ScoreField.HAS_NEED, ScoreOperator.IS_SET, null)
    ).toBe(true);
  });
});
