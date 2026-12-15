import { ImportFieldKind } from '@modules/base/data-import/domain/interface';
import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  IMPORT_FILE_NAME_MAX_LENGTH,
  IMPORT_MAX_COLUMNS,
  IMPORT_UPLOAD_CHUNK,
} from '../../domain/constant';
import {
  ImportJob,
  ImportPendingRow,
  ImportRowProblem,
  ImportSkippedRow,
} from '../../domain/entity';
import {
  ImportJobStatus,
  ImportMoneyUnit,
  ImportProblem,
  ImportSource,
} from '../../domain/enum';

const HEADER_MAX_LENGTH = 200;
/** Lists in an answer stay short; the error report has them all. */
const ANSWER_LIST_LIMIT = 200;

export class CreateImportRequestDto {
  @ApiProperty({ enum: ImportSource })
  @IsEnum(ImportSource)
  source!: ImportSource;

  @ApiProperty({ description: 'contacts, deals, invoices or activities.' })
  @IsString()
  @MaxLength(40)
  target!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(IMPORT_FILE_NAME_MAX_LENGTH)
  fileName!: string;

  @ApiProperty({
    type: [String],
    description: 'Column names, first row of the file.',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(IMPORT_MAX_COLUMNS)
  @IsString({ each: true })
  @MaxLength(HEADER_MAX_LENGTH, { each: true })
  header!: string[];

  @ApiPropertyOptional({
    description:
      'Column index per field key (null leaves it out). Left out: columns are matched by name.',
    type: 'object',
    additionalProperties: { type: 'integer', nullable: true },
  })
  @IsOptional()
  @IsObject()
  mapping?: Record<string, number | null>;

  @ApiProperty({ enum: ImportMoneyUnit })
  @IsEnum(ImportMoneyUnit)
  moneyUnit!: ImportMoneyUnit;

  @ApiPropertyOptional({
    description: 'Import rows whose phone or email already exists.',
  })
  @IsOptional()
  @IsBoolean()
  isDuplicateAllowed?: boolean;
}

export class AddImportRowsRequestDto {
  @ApiProperty({
    description: `Up to ${IMPORT_UPLOAD_CHUNK} rows of cells, in file order, without the header.`,
    type: 'array',
    items: { type: 'array', items: { type: 'string' } },
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(IMPORT_UPLOAD_CHUNK)
  @IsArray({ each: true })
  rows!: string[][];
}

export class ImportJobQueryRequestDto extends PageQueryRequestDto {}

export class ImportFieldResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty({ enum: ImportFieldKind }) kind!: ImportFieldKind;
  @ApiProperty() isRequired!: boolean;
  @ApiProperty({ type: [String] }) aliases!: string[];
}

export class ImportTargetResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty({ type: [ImportFieldResponseDto] })
  fields!: ImportFieldResponseDto[];
}

export class ImportPresetsResponseDto {
  @ApiProperty({ enum: ImportSource, isArray: true })
  sources!: ImportSource[];
  @ApiProperty({ type: [ImportTargetResponseDto] })
  targets!: ImportTargetResponseDto[];
  @ApiProperty() maxRows!: number;
  @ApiProperty() uploadChunk!: number;
}

export class ImportProblemResponseDto {
  @ApiProperty() row!: number;
  @ApiProperty() field!: string;
  @ApiProperty({ enum: ImportProblem }) problem!: ImportProblem;
}

export class ImportSkippedResponseDto {
  @ApiProperty() row!: number;
  @ApiProperty() reason!: string;
}

export class ImportPreviewRowResponseDto {
  @ApiProperty() row!: number;
  @ApiProperty({ type: 'object', additionalProperties: { type: 'string' } })
  values!: Partial<Record<string, string>>;
}

export class ImportJobResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ImportSource }) source!: ImportSource;
  @ApiProperty() target!: string;
  @ApiProperty() fileName!: string;
  @ApiProperty({ enum: ImportJobStatus }) status!: ImportJobStatus;
  @ApiProperty({ type: [String] }) header!: string[];
  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'integer', nullable: true },
  })
  mapping!: Record<string, number | null>;
  @ApiProperty({ enum: ImportMoneyUnit }) moneyUnit!: ImportMoneyUnit;
  @ApiProperty() isDuplicateAllowed!: boolean;
  @ApiProperty() totalRows!: number;
  @ApiProperty() validRows!: number;
  @ApiProperty({ description: 'Rows imported or skipped so far.' })
  doneRows!: number;
  @ApiProperty() problemCount!: number;
  @ApiProperty({ type: [ImportProblemResponseDto] })
  problems!: ImportProblemResponseDto[];
  @ApiProperty() createdCount!: number;
  @ApiProperty() skippedCount!: number;
  @ApiProperty({ type: [ImportSkippedResponseDto] })
  skipped!: ImportSkippedResponseDto[];
  @ApiProperty({
    type: [ImportPreviewRowResponseDto],
    description: 'First checked rows; only on a single job before it runs.',
  })
  preview!: ImportPreviewRowResponseDto[];
  @ApiProperty() createdAt!: Date;
  @ApiProperty({ nullable: true, type: Date }) finishedAt!: Date | null;

  static fromEntity(
    job: ImportJob,
    preview: ImportPendingRow[] = []
  ): ImportJobResponseDto {
    const problems: ImportRowProblem[] = job.problems.slice(
      0,
      ANSWER_LIST_LIMIT
    );
    const skipped: ImportSkippedRow[] = job.skipped.slice(0, ANSWER_LIST_LIMIT);
    return {
      id: job.id,
      source: job.source,
      target: job.target,
      fileName: job.fileName,
      status: job.status,
      header: job.header,
      mapping: job.mapping,
      moneyUnit: job.moneyUnit,
      isDuplicateAllowed: job.isDuplicateAllowed,
      totalRows: job.totalRows,
      validRows: job.validRows,
      doneRows: job.createdCount + job.skippedCount,
      problemCount: job.problemCount,
      problems,
      createdCount: job.createdCount,
      skippedCount: job.skippedCount,
      skipped,
      preview,
      createdAt: job.createdAt,
      finishedAt: job.finishedAt,
    };
  }
}

export class ImportReportResponseDto {
  @ApiProperty({ type: [ImportProblemResponseDto] })
  problems!: ImportProblemResponseDto[];
  @ApiProperty({ type: [ImportSkippedResponseDto] })
  skipped!: ImportSkippedResponseDto[];
  @ApiProperty({ description: 'All refused cells, also past the kept list.' })
  problemCount!: number;
}
