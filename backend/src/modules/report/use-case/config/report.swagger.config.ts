import {
  badRequestResponse,
  describeEndpoint,
  okResponse,
} from '@modules/base/swagger/use-case/util';

export const salesReportEndpoint = () =>
  describeEndpoint(
    'Sales overview',
    'OWNER and MANAGER. New and qualified contacts, confirmed orders, issued invoices and collected money in the days given, each with the same number of days before and the percent change (13.01). Deal figures only with the marketing add-on. Amounts in rials.',
    [
      okResponse('The figures.'),
      badRequestResponse('Range invalid, at most a year.'),
    ]
  );

export const callReportEndpoint = () =>
  describeEndpoint(
    'Calls report',
    'Tenant users; AGENT sees own calls only. Inbound, outbound, unreached and minutes, per user and per outcome, with the period before for comparison (13.06).',
    [
      okResponse('The report.'),
      badRequestResponse('Range invalid, at most a year.'),
    ]
  );
