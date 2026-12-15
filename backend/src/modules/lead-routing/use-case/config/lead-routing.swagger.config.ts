import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'Marketing add-on. OWNER and MANAGER only.';

export const getRoutingSettingsEndpoint = () =>
  describeEndpoint(
    'Lead job settings',
    `${MANAGERS} Hours before an untouched assigned lead returns to the queue (03.07) and days before a lost lead is opened again for contacts who did not opt out (04.12). null = off.`,
    [okResponse('The settings.')]
  );

export const saveRoutingSettingsEndpoint = () =>
  describeEndpoint('Save lead job settings', MANAGERS, [
    okResponse('The settings.'),
    badRequestResponse('Out of range.'),
  ]);

export const listRoutingMembersEndpoint = () =>
  describeEndpoint(
    'Routing experts',
    `${MANAGERS} With skills (03.04), cities (03.05), cap (03.06) and open leads now.`,
    [okResponse('The experts.')]
  );

export const saveRoutingMemberEndpoint = () =>
  describeEndpoint(
    'Add or edit a routing expert',
    `${MANAGERS} The user must be an active member. At most 100.`,
    [
      okResponse('The expert.'),
      badRequestResponse('Inactive user or too many.'),
    ]
  );

export const deleteRoutingMemberEndpoint = () =>
  describeEndpoint('Remove a routing expert', MANAGERS, [
    okResponse('Removed.'),
    notFoundResponse(),
  ]);

export const listRoutingRulesEndpoint = () =>
  describeEndpoint(
    'Routing rules',
    `${MANAGERS} By priority. A new unassigned lead (not in review) goes by the first active rule whose source, campaign and city filters match; empty filters match all. Round robin (03.02) or fewest open leads (03.03), among the rule's experts who are available, under their cap and, if asked, cover the topic and city. No match: the lead stays in the queue.`,
    [okResponse('The rules.')]
  );

export const saveRoutingRuleEndpoint = () =>
  describeEndpoint('Save a routing rule', `${MANAGERS} At most 50.`, [
    createdResponse('The rule.'),
    badRequestResponse('Too many rules.'),
    notFoundResponse(),
  ]);

export const deleteRoutingRuleEndpoint = () =>
  describeEndpoint('Delete a routing rule', MANAGERS, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const listScoreRulesEndpoint = () =>
  describeEndpoint(
    'Scoring rules',
    `${MANAGERS} A lead's auto score is the sum of the points of the active rules it meets; it is recalculated each time the lead is saved (04.08).`,
    [okResponse('The rules.')]
  );

export const saveScoreRuleEndpoint = () =>
  describeEndpoint(
    'Save a scoring rule',
    `${MANAGERS} equals for text fields, at_least for interest_count and budget, is_set for any. At most 100.`,
    [
      createdResponse('The rule.'),
      badRequestResponse('Operator does not fit the field, or too many.'),
      notFoundResponse(),
    ]
  );

export const deleteScoreRuleEndpoint = () =>
  describeEndpoint('Delete a scoring rule', MANAGERS, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);
