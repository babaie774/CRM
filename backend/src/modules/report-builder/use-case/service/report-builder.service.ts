import { PackageKey } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  REPORT_BUILDER_MESSAGES as M,
  REPORT_ROW_LIMIT,
  REPORT_SOURCES,
  ReportSource,
} from '../../domain/constant';
import {
  CustomReport,
  MetricDefinition,
  ReportFilter,
} from '../../domain/entity';
import {
  REPORT_BUILDER_STORE_PORT,
  REPORT_QUERY_REPOSITORY_TOKEN,
  ReportBuilderStorePort,
  ReportQueryRepositoryPort,
} from '../../domain/interface';
import {
  buildMetricSql,
  buildReportSql,
  opsForKind,
  ReportShape,
  resultColumns,
} from '../../domain/util';
import {
  MetricValueQueryRequestDto,
  ReportFilterRequestDto,
  ReportRunResponseDto,
  ReportShapeRequestDto,
  ReportSourceResponseDto,
  SaveMetricRequestDto,
  SaveReportRequestDto,
} from '../dto';

/** Reports a manager builds without code (13.14) and metric definitions (13.16). */
@Injectable()
export class ReportBuilderService {
  constructor(
    @Inject(REPORT_BUILDER_STORE_PORT)
    private readonly store: ReportBuilderStorePort,
    @Inject(REPORT_QUERY_REPOSITORY_TOKEN)
    private readonly queries: ReportQueryRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  /** Sources of the organization's packages, with their fields and filters. */
  sources(): ReportSourceResponseDto[] {
    return Object.values(ReportSource)
      .filter(source => this.hasPackage(source))
      .map(source => ({
        key: source,
        fields: Object.entries(REPORT_SOURCES[source].fields).map(
          ([key, field]) => ({
            key,
            kind: field.kind,
            ops: [...opsForKind(field.kind)],
          })
        ),
      }));
  }

  findReports(): Promise<CustomReport[]> {
    return this.store.of(CustomReport).findAll({}, { name: 'ASC' });
  }

  async findReport(id: string): Promise<CustomReport> {
    const row = await this.store.of(CustomReport).findById(id);
    if (!row) throw AppException.notFound(M.NOT_FOUND);
    return row;
  }

  async createReport(input: SaveReportRequestDto): Promise<CustomReport> {
    return this.store.of(CustomReport).create(await this.reportValues(input));
  }

  async updateReport(
    id: string,
    input: SaveReportRequestDto
  ): Promise<CustomReport> {
    const row = await this.findReport(id);
    return this.store
      .of(CustomReport)
      .save(Object.assign(row, await this.reportValues(input)));
  }

  async removeReport(id: string): Promise<void> {
    await this.findReport(id);
    await this.store.of(CustomReport).softDelete(id);
  }

  async runReport(id: string): Promise<ReportRunResponseDto> {
    const row = await this.findReport(id);
    return this.run(this.toShape(row));
  }

  /** Runs a report before it is saved, so the builder shows the result. */
  preview(input: ReportShapeRequestDto): Promise<ReportRunResponseDto> {
    return this.run(this.toShape(input));
  }

  findMetrics(): Promise<MetricDefinition[]> {
    return this.store.of(MetricDefinition).findAll({}, { name: 'ASC' });
  }

  async findMetric(id: string): Promise<MetricDefinition> {
    const row = await this.store.of(MetricDefinition).findById(id);
    if (!row) throw AppException.notFound(M.METRIC_NOT_FOUND);
    return row;
  }

  createMetric(input: SaveMetricRequestDto): Promise<MetricDefinition> {
    return this.store.of(MetricDefinition).create(this.metricValues(input));
  }

  async updateMetric(
    id: string,
    input: SaveMetricRequestDto
  ): Promise<MetricDefinition> {
    const row = await this.findMetric(id);
    return this.store
      .of(MetricDefinition)
      .save(Object.assign(row, this.metricValues(input)));
  }

  async removeMetric(id: string): Promise<void> {
    await this.findMetric(id);
    await this.store.of(MetricDefinition).softDelete(id);
  }

  async metricValue(
    id: string,
    period: MetricValueQueryRequestDto
  ): Promise<number> {
    const metric = await this.findMetric(id);
    this.checkPackage(metric.source);
    const [row] = await this.queries.run(
      buildMetricSql(metric, this.context.getTenantId(), period)
    );
    return Number(row?.m ?? 0);
  }

  private async run(shape: ReportShape): Promise<ReportRunResponseDto> {
    this.checkPackage(shape.source);
    const columns = resultColumns(shape);
    const rows = await this.queries.run(
      buildReportSql(shape, this.context.getTenantId(), REPORT_ROW_LIMIT + 1)
    );
    const keys = shape.groupBy ? ['g', 'm'] : columns.map((_, i) => `c${i}`);
    return {
      columns,
      rows: rows
        .slice(0, REPORT_ROW_LIMIT)
        .map(row => keys.map(key => row[key] ?? null)),
      isTruncated: rows.length > REPORT_ROW_LIMIT,
    };
  }

  private async reportValues(
    input: SaveReportRequestDto
  ): Promise<Partial<CustomReport>> {
    const shape = this.toShape(input);
    this.checkPackage(shape.source);
    resultColumns(shape);
    buildReportSql(shape, this.context.getTenantId(), REPORT_ROW_LIMIT);
    const names = await this.users.findNames(input.recipientUserIds);
    return {
      ...shape,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      frequency: input.frequency,
      recipientUserIds: input.recipientUserIds.filter(id => names.has(id)),
    };
  }

  private metricValues(input: SaveMetricRequestDto): Partial<MetricDefinition> {
    this.checkPackage(input.source);
    const values = {
      name: input.name.trim(),
      description: input.description?.trim() || null,
      source: input.source,
      filters: toFilters(input.filters),
      measure: input.measure,
      measureField: input.measureField || null,
      dateField: input.dateField || null,
    };
    buildMetricSql(values, this.context.getTenantId(), {});
    return values;
  }

  private toShape(input: ReportShapeRequestDto | CustomReport): ReportShape {
    const groupBy = input.groupBy || null;
    if (!groupBy && !input.columns.length) {
      throw AppException.badRequest(M.NO_COLUMNS);
    }
    return {
      source: input.source,
      columns: groupBy ? [] : Array.from(new Set(input.columns)),
      filters: toFilters(input.filters),
      groupBy,
      measure: input.measure,
      measureField: input.measureField || null,
    };
  }

  private hasPackage(source: ReportSource): boolean {
    const needed = REPORT_SOURCES[source].package;
    return (
      needed === PackageKey.CORE ||
      this.context.getActor().packages.includes(needed)
    );
  }

  private checkPackage(source: ReportSource): void {
    if (!this.hasPackage(source)) {
      throw AppException.forbidden(M.PACKAGE_MISSING);
    }
  }
}

const toFilters = (
  filters: (ReportFilterRequestDto | ReportFilter)[]
): ReportFilter[] =>
  filters.map(filter => ({
    field: filter.field,
    op: filter.op,
    value: filter.value ?? null,
  }));
