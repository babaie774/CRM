import { FilterOp, ReportMeasure, ReportSource } from '../constant';

import {
  buildMetricSql,
  buildReportSql,
  resultColumns,
} from './report-sql.util';

const TENANT = '11111111-1111-4111-8111-111111111111';

describe('report-sql.util', () => {
  it('reads only whitelisted columns and binds every value', () => {
    const query = buildReportSql(
      {
        source: ReportSource.CONTACTS,
        columns: ['name', 'owner'],
        filters: [
          { field: 'city', op: FilterOp.CONTAINS, value: "50%_x'; DROP" },
          { field: 'createdAt', op: FilterOp.LAST_DAYS, value: '30' },
        ],
        groupBy: null,
        measure: ReportMeasure.COUNT,
        measureField: null,
      },
      TENANT,
      100
    );
    expect(query.sql).toContain('FROM contact t WHERE t.tenant_id = $1');
    expect(query.sql).toContain('u.tenant_id = t.tenant_id');
    expect(query.sql).not.toContain('DROP');
    expect(query.params).toEqual([TENANT, "%50\\%\\_x'; DROP%", 30, 100]);
  });

  it('groups dates by month and sums a money field', () => {
    const shape = {
      source: ReportSource.INVOICES,
      columns: [],
      filters: [],
      groupBy: 'issueDate',
      measure: ReportMeasure.SUM,
      measureField: 'total',
    };
    expect(buildReportSql(shape, TENANT, 10).sql).toContain(
      "date_trunc('month', t.issue_date)"
    );
    expect(resultColumns(shape).map(column => column.kind)).toEqual([
      'date',
      'money',
    ]);
  });

  it('refuses unknown fields, wrong filters and sum of text', () => {
    const base = {
      source: ReportSource.CONTACTS,
      columns: ['name'],
      groupBy: null,
      measure: ReportMeasure.COUNT,
      measureField: null,
    };
    expect(() =>
      buildReportSql(
        { ...base, columns: ['password_hash'], filters: [] },
        TENANT,
        1
      )
    ).toThrow();
    expect(() =>
      buildReportSql(
        { ...base, filters: [{ field: 'name', op: FilterOp.GT, value: '1' }] },
        TENANT,
        1
      )
    ).toThrow();
    expect(() =>
      buildMetricSql(
        {
          source: ReportSource.CONTACTS,
          filters: [],
          measure: ReportMeasure.SUM,
          measureField: 'name',
          dateField: null,
        },
        TENANT,
        {}
      )
    ).toThrow();
  });

  it('limits a metric to the period on its date field', () => {
    const query = buildMetricSql(
      {
        source: ReportSource.ACTIVITIES,
        filters: [{ field: 'type', op: FilterOp.EQ, value: 'call' }],
        measure: ReportMeasure.COUNT,
        measureField: null,
        dateField: 'occurredAt',
      },
      TENANT,
      { from: '2026-12-01', to: '2026-12-31' }
    );
    expect(query.sql).toContain('t.occurred_at >= $3::date');
    expect(query.params).toEqual([TENANT, 'call', '2026-12-01', '2026-12-31']);
  });
});
