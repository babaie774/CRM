import { AppException } from '@modules/base/error-monitoring/domain/exception';

import {
  FieldKind,
  FILTER_VALUE_MAX_LENGTH,
  FilterOp,
  LAST_DAYS_MAX,
  REPORT_BUILDER_MESSAGES as M,
  REPORT_SOURCES,
  ReportMeasure,
  ReportSource,
  SourceField,
} from '../constant';
import { ReportFilter } from '../entity';

/**
 * Builds the SQL of a custom report or metric (13.14, 13.16). Table and column
 * names come only from REPORT_SOURCES; every value is a bound parameter, and
 * the first parameter is always the caller's tenant.
 */
export interface ReportShape {
  source: ReportSource;
  columns: string[];
  filters: ReportFilter[];
  groupBy: string | null;
  measure: ReportMeasure;
  measureField: string | null;
}

export interface MetricShape {
  source: ReportSource;
  filters: ReportFilter[];
  measure: ReportMeasure;
  measureField: string | null;
  dateField: string | null;
}

export interface BuiltQuery {
  sql: string;
  params: unknown[];
}

export interface ResultColumn {
  key: string;
  kind: FieldKind;
}

const ALIAS = 't';
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LIKE_SPECIAL = /[\\%_]/g;
const NUMERIC_KINDS = new Set([FieldKind.NUMBER, FieldKind.MONEY]);

const OPS_BY_KIND: Record<FieldKind, readonly FilterOp[]> = {
  [FieldKind.TEXT]: [
    FilterOp.EQ,
    FilterOp.NEQ,
    FilterOp.CONTAINS,
    FilterOp.EMPTY,
    FilterOp.NOT_EMPTY,
  ],
  [FieldKind.NUMBER]: [
    FilterOp.EQ,
    FilterOp.NEQ,
    FilterOp.GT,
    FilterOp.GTE,
    FilterOp.LT,
    FilterOp.LTE,
    FilterOp.EMPTY,
    FilterOp.NOT_EMPTY,
  ],
  [FieldKind.MONEY]: [
    FilterOp.EQ,
    FilterOp.NEQ,
    FilterOp.GT,
    FilterOp.GTE,
    FilterOp.LT,
    FilterOp.LTE,
  ],
  [FieldKind.DATE]: [
    FilterOp.GT,
    FilterOp.GTE,
    FilterOp.LT,
    FilterOp.LTE,
    FilterOp.LAST_DAYS,
    FilterOp.EMPTY,
    FilterOp.NOT_EMPTY,
  ],
  [FieldKind.BOOL]: [FilterOp.EQ],
  [FieldKind.USER]: [
    FilterOp.EQ,
    FilterOp.NEQ,
    FilterOp.EMPTY,
    FilterOp.NOT_EMPTY,
  ],
  [FieldKind.TAGS]: [FilterOp.HAS, FilterOp.EMPTY, FilterOp.NOT_EMPTY],
};

const COMPARE: Partial<Record<FilterOp, string>> = {
  [FilterOp.EQ]: '=',
  [FilterOp.NEQ]: 'IS DISTINCT FROM',
  [FilterOp.GT]: '>',
  [FilterOp.GTE]: '>=',
  [FilterOp.LT]: '<',
  [FilterOp.LTE]: '<=',
};

export const opsForKind = (kind: FieldKind): readonly FilterOp[] =>
  OPS_BY_KIND[kind];

export const fieldOf = (source: ReportSource, key: string): SourceField => {
  const field = REPORT_SOURCES[source].fields[key];
  if (!field) throw AppException.badRequest(M.UNKNOWN_FIELD);
  return field;
};

const columnRef = (field: SourceField): string => `${ALIAS}.${field.column}`;

/** What a user sees for a field: a user's name instead of their id. */
const displayExpr = (field: SourceField): string =>
  field.kind === FieldKind.USER
    ? `(SELECT u.full_name FROM app_user u WHERE u.id = ${columnRef(field)} AND u.tenant_id = ${ALIAS}.tenant_id)`
    : columnRef(field);

/** Dates group by month; the rest by their shown value. */
const groupExpr = (field: SourceField): string =>
  field.kind === FieldKind.DATE
    ? `to_char(date_trunc('month', ${columnRef(field)}), 'YYYY-MM-DD')`
    : displayExpr(field);

const measureExpr = (
  source: ReportSource,
  measure: ReportMeasure,
  measureField: string | null
): string => {
  if (measure === ReportMeasure.COUNT) return 'count(*)::int';
  const field = measureField ? fieldOf(source, measureField) : null;
  if (!field || !NUMERIC_KINDS.has(field.kind)) {
    throw AppException.badRequest(M.NEEDS_NUMBER_FIELD);
  }
  const fn = measure === ReportMeasure.SUM ? 'sum' : 'avg';
  return `coalesce(${fn}(${columnRef(field)}), 0)::float8`;
};

const badFilter = (): AppException => AppException.badRequest(M.BAD_FILTER);

const lastDaysValue = (value: ReportFilter['value']): number => {
  const days = Number(value);
  if (!Number.isInteger(days) || days < 1 || days > LAST_DAYS_MAX)
    throw badFilter();
  return days;
};

const numberValue = (value: ReportFilter['value']): number => {
  const number = Number(value);
  if (value === null || value === '' || !Number.isFinite(number))
    throw badFilter();
  return number;
};

const boolValue = (value: ReportFilter['value']): boolean => {
  if (value !== 'true' && value !== 'false') throw badFilter();
  return value === 'true';
};

const TEXT_PATTERN: Partial<Record<FieldKind, RegExp>> = {
  [FieldKind.DATE]: DATE_ONLY,
  [FieldKind.USER]: UUID,
};

const textValue = (field: SourceField, filter: ReportFilter): string => {
  const text = typeof filter.value === 'string' ? filter.value.trim() : '';
  const pattern = TEXT_PATTERN[field.kind];
  if (!text || text.length > FILTER_VALUE_MAX_LENGTH) throw badFilter();
  if (pattern && !pattern.test(text)) throw badFilter();
  return filter.op === FilterOp.CONTAINS
    ? `%${text.replace(LIKE_SPECIAL, char => `\\${char}`)}%`
    : text;
};

const filterValue = (field: SourceField, filter: ReportFilter): unknown => {
  if (filter.op === FilterOp.LAST_DAYS) return lastDaysValue(filter.value);
  if (NUMERIC_KINDS.has(field.kind)) return numberValue(filter.value);
  if (field.kind === FieldKind.BOOL) return boolValue(filter.value);
  return textValue(field, filter);
};

const filterSql = (
  source: ReportSource,
  filter: ReportFilter,
  params: unknown[]
): string => {
  const field = fieldOf(source, filter.field);
  if (!OPS_BY_KIND[field.kind].includes(filter.op)) throw badFilter();
  const ref = columnRef(field);
  if (filter.op === FilterOp.EMPTY)
    return field.kind === FieldKind.TAGS
      ? `cardinality(${ref}) = 0`
      : `${ref} IS NULL`;
  if (filter.op === FilterOp.NOT_EMPTY)
    return field.kind === FieldKind.TAGS
      ? `cardinality(${ref}) > 0`
      : `${ref} IS NOT NULL`;
  params.push(filterValue(field, filter));
  const slot = `$${params.length}`;
  switch (filter.op) {
    case FilterOp.CONTAINS:
      return `${ref} ILIKE ${slot}`;
    case FilterOp.HAS:
      return `${slot} = ANY(${ref})`;
    case FilterOp.LAST_DAYS:
      return `${ref} >= now() - make_interval(days => ${slot})`;
    default:
      return `${ref} ${COMPARE[filter.op] ?? '='} ${slot}`;
  }
};

const whereSql = (
  source: ReportSource,
  filters: ReportFilter[],
  params: unknown[]
): string =>
  [
    `${ALIAS}.tenant_id = $1`,
    `${ALIAS}.deleted_at IS NULL`,
    ...filters.map(filter => filterSql(source, filter, params)),
  ].join(' AND ');

/** Shape of the result: the chosen columns, or the group and its measure. */
export const resultColumns = (shape: ReportShape): ResultColumn[] => {
  if (shape.groupBy) {
    const group = fieldOf(shape.source, shape.groupBy);
    const measured = shape.measureField
      ? fieldOf(shape.source, shape.measureField).kind
      : FieldKind.NUMBER;
    return [
      { key: shape.groupBy, kind: group.kind },
      {
        key: shape.measure,
        kind:
          shape.measure === ReportMeasure.COUNT ? FieldKind.NUMBER : measured,
      },
    ];
  }
  return shape.columns.map(key => ({
    key,
    kind: fieldOf(shape.source, key).kind,
  }));
};

export const buildReportSql = (
  shape: ReportShape,
  tenantId: string,
  limit: number
): BuiltQuery => {
  const table = REPORT_SOURCES[shape.source].table;
  const params: unknown[] = [tenantId];
  const where = whereSql(shape.source, shape.filters, params);
  params.push(limit);
  const limitSlot = `$${params.length}`;
  if (shape.groupBy) {
    const group = groupExpr(fieldOf(shape.source, shape.groupBy));
    const measure = measureExpr(
      shape.source,
      shape.measure,
      shape.measureField
    );
    return {
      sql: `SELECT ${group} AS g, ${measure} AS m FROM ${table} ${ALIAS} WHERE ${where} GROUP BY 1 ORDER BY 2 DESC LIMIT ${limitSlot}`,
      params,
    };
  }
  const select = shape.columns
    .map(
      (key, index) => `${displayExpr(fieldOf(shape.source, key))} AS c${index}`
    )
    .join(', ');
  return {
    sql: `SELECT ${select} FROM ${table} ${ALIAS} WHERE ${where} ORDER BY ${ALIAS}.created_at DESC LIMIT ${limitSlot}`,
    params,
  };
};

export const buildMetricSql = (
  shape: MetricShape,
  tenantId: string,
  period: { from?: string; to?: string }
): BuiltQuery => {
  const table = REPORT_SOURCES[shape.source].table;
  const params: unknown[] = [tenantId];
  const conditions = [whereSql(shape.source, shape.filters, params)];
  if (shape.dateField) {
    const ref = columnRef(fieldOf(shape.source, shape.dateField));
    if (period.from) {
      params.push(period.from);
      conditions.push(`${ref} >= $${params.length}::date`);
    }
    if (period.to) {
      params.push(period.to);
      conditions.push(`${ref} < ($${params.length}::date + interval '1 day')`);
    }
  }
  const measure = measureExpr(shape.source, shape.measure, shape.measureField);
  return {
    sql: `SELECT ${measure} AS m FROM ${table} ${ALIAS} WHERE ${conditions.join(' AND ')}`,
    params,
  };
};
