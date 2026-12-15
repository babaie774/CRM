import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

export const metricsEndpoint = () =>
  describeEndpoint(
    'Service metrics',
    'For the tech team and uptime tools: send the METRICS_TOKEN in the x-metrics-token header. Requests, 5xx answers, slow requests and response-time percentiles of this API process, and the errors seen in the last hour (16.17).',
    [okResponse('The metrics.'), notFoundResponse('No token, or a wrong one.')]
  );

export const clientErrorEndpoint = () =>
  describeEndpoint(
    'Report a browser error',
    'Public. The web panel sends an error it caught; at most 20 a minute from one address (16.17).',
    [createdResponse('Kept.'), badRequestResponse('Too many reports.')]
  );
