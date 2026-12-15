import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import {
  FieldKind,
  FILTER_VALUE_MAX_LENGTH,
  FilterOp,
  REPORT_DESCRIPTION_MAX_LENGTH,
  REPORT_MAX_COLUMNS,
  REPORT_MAX_FILTERS,
  REPORT_MAX_RECIPIENTS,
  REPORT_NAME_MAX_LENGTH,
  ReportMeasure,
  ReportSource,
  ScheduleFrequency,
} from '../../domain/constant';
import {
  CustomReport,
  MetricDefinition,
  ReportFilter,
} from '../../domain/entity';

const FIELD_KEY_MAX_LENGTH = 60;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export class ReportFilterRequestDto {
  @ApiProperty({ example: 'type' })
  @IsString()
  @MaxLength(FIELD_KEY_MAX_LENGTH)
  field!: string;

  @ApiProperty({ enum: FilterOp })
  @IsEnum(FilterOp)
  op!: FilterOp;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description:
      'Text, number, YYYY-MM-DD date, user id, true/false, or days for last_days. Empty for empty / not_empty.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(FILTER_VALUE_MAX_LENGTH)
  value?: string | null;
}

/** What to read and how to measure it: shared by reports and previews. */
export class ReportShapeRequestDto {
  @ApiProperty({ enum: ReportSource })
  @IsEnum(ReportSource)
  source!: ReportSource;

  @ApiProperty({ type: [String], description: 'Field keys of the source.' })
  @IsArray()
  @ArrayMaxSize(REPORT_MAX_COLUMNS)
  @IsString({ each: true })
  @MaxLength(FIELD_KEY_MAX_LENGTH, { each: true })
  columns!: string[];

  @ApiProperty({ type: [ReportFilterRequestDto] })
  @IsArray()
  @ArrayMaxSize(REPORT_MAX_FILTERS)
  @ValidateNested({ each: true })
  @Type(() => ReportFilterRequestDto)
  filters!: ReportFilterRequestDto[];

  @ApiPropertyOptional({ nullable: true, description: 'Field to group by.' })
  @IsOptional()
  @IsString()
  @MaxLength(FIELD_KEY_MAX_LENGTH)
  groupBy?: string | null;

  @ApiProperty({ enum: ReportMeasure })
  @IsEnum(ReportMeasure)
  measure!: ReportMeasure;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(FIELD_KEY_MAX_LENGTH)
  measureField?: string | null;
}

export class SaveReportRequestDto extends ReportShapeRequestDto {
  @ApiProperty()
  @IsString()
  @MaxLength(REPORT_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(REPORT_DESCRIPTION_MAX_LENGTH)
  description?: string | null;

  @ApiProperty({ enum: ScheduleFrequency })
  @IsEnum(ScheduleFrequency)
  frequency!: ScheduleFrequency;

  @ApiProperty({ type: [String], description: 'Users told when it is due.' })
  @IsArray()
  @ArrayMaxSize(REPORT_MAX_RECIPIENTS)
  @IsUUID('4', { each: true })
  recipientUserIds!: string[];
}

export class SaveMetricRequestDto {
  @ApiProperty({ example: 'Effective call' })
  @IsString()
  @MaxLength(REPORT_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(REPORT_DESCRIPTION_MAX_LENGTH)
  description?: string | null;

  @ApiProperty({ enum: ReportSource })
  @IsEnum(ReportSource)
  source!: ReportSource;

  @ApiProperty({ type: [ReportFilterRequestDto] })
  @IsArray()
  @ArrayMaxSize(REPORT_MAX_FILTERS)
  @ValidateNested({ each: true })
  @Type(() => ReportFilterRequestDto)
  filters!: ReportFilterRequestDto[];

  @ApiProperty({ enum: ReportMeasure })
  @IsEnum(ReportMeasure)
  measure!: ReportMeasure;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(FIELD_KEY_MAX_LENGTH)
  measureField?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Date field the period applies to.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(FIELD_KEY_MAX_LENGTH)
  dateField?: string | null;
}

export class MetricValueQueryRequestDto {
  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @Matches(DATE_ONLY)
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Matches(DATE_ONLY)
  to?: string;
}

export class ReportFilterResponseDto {
  @ApiProperty() field!: string;
  @ApiProperty({ enum: FilterOp }) op!: FilterOp;
  @ApiProperty({ type: String, nullable: true }) value!: string | null;
}

const toFilters = (filters: ReportFilter[]): ReportFilterResponseDto[] =>
  filters.map(filter => ({
    field: filter.field,
    op: filter.op,
    value: filter.value === null ? null : String(filter.value),
  }));

export class ReportResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty({ enum: ReportSource }) source!: ReportSource;
  @ApiProperty({ type: [String] }) columns!: string[];
  @ApiProperty({ type: [ReportFilterResponseDto] })
  filters!: ReportFilterResponseDto[];
  @ApiProperty({ type: String, nullable: true }) groupBy!: string | null;
  @ApiProperty({ enum: ReportMeasure }) measure!: ReportMeasure;
  @ApiProperty({ type: String, nullable: true }) measureField!: string | null;
  @ApiProperty({ enum: ScheduleFrequency }) frequency!: ScheduleFrequency;
  @ApiProperty({ type: [String] }) recipientUserIds!: string[];
  @ApiProperty({ type: String, nullable: true }) lastSentAt!: string | null;
  @ApiProperty() updatedAt!: string;

  static fromEntity(row: CustomReport): ReportResponseDto {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      source: row.source,
      columns: row.columns,
      filters: toFilters(row.filters),
      groupBy: row.groupBy,
      measure: row.measure,
      measureField: row.measureField,
      frequency: row.frequency,
      recipientUserIds: row.recipientUserIds,
      lastSentAt: row.lastSentAt?.toISOString() ?? null,
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

export class MetricResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty({ enum: ReportSource }) source!: ReportSource;
  @ApiProperty({ type: [ReportFilterResponseDto] })
  filters!: ReportFilterResponseDto[];
  @ApiProperty({ enum: ReportMeasure }) measure!: ReportMeasure;
  @ApiProperty({ type: String, nullable: true }) measureField!: string | null;
  @ApiProperty({ type: String, nullable: true }) dateField!: string | null;
  @ApiProperty() updatedAt!: string;

  static fromEntity(row: MetricDefinition): MetricResponseDto {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      source: row.source,
      filters: toFilters(row.filters),
      measure: row.measure,
      measureField: row.measureField,
      dateField: row.dateField,
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

export class ResultColumnResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty({ enum: FieldKind }) kind!: FieldKind;
}

export class ReportRunResponseDto {
  @ApiProperty({ type: [ResultColumnResponseDto] })
  columns!: ResultColumnResponseDto[];
  @ApiProperty({
    type: 'array',
    items: { type: 'array', items: {} },
    description: 'One array per row, in column order.',
  })
  rows!: unknown[][];
  @ApiProperty({ description: 'True when the row limit cut the result.' })
  isTruncated!: boolean;
}

export class MetricValueResponseDto {
  @ApiProperty() value!: number;
}

export class SourceFieldResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty({ enum: FieldKind }) kind!: FieldKind;
  @ApiProperty({ enum: FilterOp, isArray: true }) ops!: FilterOp[];
}

export class ReportSourceResponseDto {
  @ApiProperty({ enum: ReportSource }) key!: ReportSource;
  @ApiProperty({ type: [SourceFieldResponseDto] })
  fields!: SourceFieldResponseDto[];
}
