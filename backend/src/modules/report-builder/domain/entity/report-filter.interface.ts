import { FilterOp } from '../constant';

/** One condition of a report or metric, checked against REPORT_SOURCES. */
export interface ReportFilter {
  field: string;
  op: FilterOp;
  value: string | number | null;
}
