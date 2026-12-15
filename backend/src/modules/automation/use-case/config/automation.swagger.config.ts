import {
  badRequestResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER.';

export const listAutomationRunsEndpoint = () =>
  describeEndpoint(
    'Run history',
    `${MANAGERS} Background work of the tenant, newest first: what ran, why (trigger), when, and the result or error (10.09).`,
    [okResponse('A page of runs.')]
  );

export const automationSummaryEndpoint = () =>
  describeEndpoint('Queue summary', `${MANAGERS} Runs per status.`, [
    okResponse('Counts.'),
  ]);

export const getAutomationRunEndpoint = () =>
  describeEndpoint('One run', MANAGERS, [
    okResponse('The run.'),
    notFoundResponse(),
  ]);

export const retryAutomationRunEndpoint = () =>
  describeEndpoint(
    'Run again',
    `${MANAGERS} A failed or skipped run goes back to the queue with fresh attempts. Work with an idempotency key is still done once (10.11).`,
    [
      okResponse('The run.'),
      badRequestResponse('Wrong status.'),
      notFoundResponse(),
    ]
  );

export const cancelAutomationRunEndpoint = () =>
  describeEndpoint('Cancel a queued run', MANAGERS, [
    okResponse('The run.'),
    badRequestResponse('Wrong status.'),
    notFoundResponse(),
  ]);
