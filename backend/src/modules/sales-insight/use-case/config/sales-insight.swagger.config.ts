import {
  badRequestResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const RANGE_ERROR = badRequestResponse('Range invalid, at most a year.');
const MANAGERS =
  'OWNER and MANAGER, marketing add-on. Leads and deals created in the days given.';

export const funnelEndpoint = () =>
  describeEndpoint(
    'Sales funnel',
    `${MANAGERS} Leads, responded, valid, converted; deals opened, won and lost (13.02).`,
    [okResponse('The funnel.'), RANGE_ERROR]
  );

export const sourcesEndpoint = () =>
  describeEndpoint(
    'Lead sources',
    `${MANAGERS} Leads, valid and converted per source and per campaign, with spend (13.03).`,
    [okResponse('Sources and campaigns.'), RANGE_ERROR]
  );

export const expertsEndpoint = () =>
  describeEndpoint(
    'Expert performance',
    'OWNER and MANAGER, marketing add-on. Per expert: leads assigned in range, valid share, first response time, on-time responses, converted; deals won and calls in range (13.04, 13.05).',
    [okResponse('One row per expert.'), RANGE_ERROR]
  );

export const lostReasonsEndpoint = () =>
  describeEndpoint(
    'Lost reasons',
    'OWNER and MANAGER, marketing add-on. Lead and deal lost reasons closed in range, top 20 each (13.07).',
    [okResponse('Counts per reason.'), RANGE_ERROR]
  );

export const stagesEndpoint = () =>
  describeEndpoint(
    'Stage conversion',
    'OWNER and MANAGER, marketing add-on. Per stage of a pipeline: entered and advanced in range, average days in stage, open and stale deals now (13.08, 13.10, 13.11).',
    [
      okResponse('One row per stage.'),
      RANGE_ERROR,
      notFoundResponse('Pipeline not found.'),
    ]
  );

export const conversionTimeEndpoint = () =>
  describeEndpoint(
    'Time to convert',
    'OWNER and MANAGER, marketing add-on. Days from lead to converted and from deal to won, for those closed in range (13.09).',
    [okResponse('Average and median days.'), RANGE_ERROR]
  );

export const forecastEndpoint = () =>
  describeEndpoint(
    'Sales forecast',
    'OWNER and MANAGER, marketing add-on. Open deals by expected close (overdue, 30, 60, 90 days, later, no date) with value and value times probability (13.12).',
    [
      okResponse('One row per bucket that has deals.'),
      notFoundResponse('Pipeline not found.'),
    ]
  );

export const listTargetsEndpoint = () =>
  describeEndpoint(
    'Sales targets',
    'OWNER and MANAGER, marketing add-on. The newest 50 targets with what was reached in their dates (13.13).',
    [okResponse('Targets with progress.')]
  );

export const saveTargetEndpoint = () =>
  describeEndpoint(
    'Save a sales target',
    'OWNER and MANAGER, marketing add-on. For one expert or the team (no userId); at least one goal; up to a year.',
    [
      okResponse('The target with progress.'),
      badRequestResponse('Dates, goals or user invalid.'),
      notFoundResponse('Target not found.'),
    ]
  );

export const deleteTargetEndpoint = () =>
  describeEndpoint(
    'Delete a sales target',
    'OWNER and MANAGER, marketing add-on.',
    [okResponse('Deleted.'), notFoundResponse('Target not found.')]
  );
