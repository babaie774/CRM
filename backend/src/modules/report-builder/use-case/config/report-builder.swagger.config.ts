import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const WHO = 'OWNER and MANAGER.';
const BAD_SHAPE = badRequestResponse(
  'Unknown field, filter that does not fit the field, or sum/avg without a number field.'
);

export const reportSourcesEndpoint = () =>
  describeEndpoint(
    'Report sources',
    `${WHO} Tables of the organization's packages, their fields, field kinds and allowed filters (13.14).`,
    [okResponse('The sources.'), forbiddenResponse()]
  );

export const listReportsEndpoint = () =>
  describeEndpoint('Saved reports', `${WHO} By name.`, [
    okResponse('The reports.'),
    forbiddenResponse(),
  ]);

export const reportEndpoint = () =>
  describeEndpoint('One saved report', WHO, [
    okResponse('The report.'),
    notFoundResponse(),
  ]);

export const createReportEndpoint = () =>
  describeEndpoint(
    'Save a new report',
    `${WHO} Columns, filters, an optional group-by with count, sum or average, and a schedule with recipients (13.14, 13.15). Unknown recipients are dropped.`,
    [createdResponse('Saved.'), BAD_SHAPE, forbiddenResponse()]
  );

export const updateReportEndpoint = () =>
  describeEndpoint('Change a report', WHO, [
    okResponse('Saved.'),
    BAD_SHAPE,
    notFoundResponse(),
  ]);

export const removeReportEndpoint = () =>
  describeEndpoint('Delete a report', WHO, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const runReportEndpoint = () =>
  describeEndpoint(
    'Run a report',
    `${WHO} Rows in column order, at most 5000; isTruncated tells when more matched. The panel exports this to Excel, CSV or PDF (13.15).`,
    [okResponse('The result.'), notFoundResponse(), forbiddenResponse()]
  );

export const previewReportEndpoint = () =>
  describeEndpoint('Try a report before saving', WHO, [
    okResponse('The result.'),
    BAD_SHAPE,
    forbiddenResponse(),
  ]);

export const listMetricsEndpoint = () =>
  describeEndpoint(
    'Metric definitions',
    `${WHO} Each metric with the exact rule it is counted by (13.16).`,
    [okResponse('The metrics.'), forbiddenResponse()]
  );

export const createMetricEndpoint = () =>
  describeEndpoint(
    'Define a metric',
    `${WHO} Source, filters and measure: the written rule is also what computes the value.`,
    [createdResponse('Saved.'), BAD_SHAPE, forbiddenResponse()]
  );

export const updateMetricEndpoint = () =>
  describeEndpoint('Change a metric definition', WHO, [
    okResponse('Saved.'),
    BAD_SHAPE,
    notFoundResponse(),
  ]);

export const removeMetricEndpoint = () =>
  describeEndpoint('Delete a metric definition', WHO, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const metricValueEndpoint = () =>
  describeEndpoint(
    'Metric value',
    `${WHO} The value for a period (from, to as YYYY-MM-DD) on the metric's date field.`,
    [okResponse('The value.'), notFoundResponse()]
  );
