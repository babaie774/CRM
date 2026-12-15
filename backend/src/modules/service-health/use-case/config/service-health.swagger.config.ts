import {
  describeEndpoint,
  okResponse,
} from '@modules/base/swagger/use-case/util';

export const serviceHealthEndpoint = () =>
  describeEndpoint(
    'Service health',
    'Owners and managers. SMS, phone system, messengers, webhooks and accounting in the last 24 hours: calls, failures, the last error and a state (16.10).',
    [okResponse('The state of each service.')]
  );
