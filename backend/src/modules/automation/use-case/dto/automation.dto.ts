import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import {
  AUTOMATION_HANDLER_MAX_LENGTH,
  AUTOMATION_RECORD_TYPE_MAX_LENGTH,
} from '../../domain/constant';
import { AutomationRun } from '../../domain/entity';
import { AutomationRunStatus, AutomationSkipReason } from '../../domain/enum';

export class AutomationRunQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: AutomationRunStatus })
  @IsOptional()
  @IsEnum(AutomationRunStatus)
  status?: AutomationRunStatus;

  @ApiPropertyOptional({ example: 'accounting.push-document' })
  @IsOptional()
  @IsString()
  @MaxLength(AUTOMATION_HANDLER_MAX_LENGTH)
  handler?: string;

  @ApiPropertyOptional({ example: 'invoice' })
  @IsOptional()
  @IsString()
  @MaxLength(AUTOMATION_RECORD_TYPE_MAX_LENGTH)
  recordType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  recordId?: string;
}

export class AutomationRunResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: 'accounting.push-document' }) handler!: string;
  @ApiProperty({ enum: AutomationRunStatus }) status!: AutomationRunStatus;
  @ApiProperty({ description: 'What started it.', example: 'invoice.update' })
  trigger!: string;
  @ApiProperty({ nullable: true }) recordType!: string | null;
  @ApiProperty({ nullable: true }) recordId!: string | null;
  @ApiProperty({ type: Object }) payload!: Record<string, unknown>;
  @ApiProperty({ type: Object, nullable: true })
  result!: Record<string, unknown> | null;
  @ApiProperty({ nullable: true }) error!: string | null;
  @ApiProperty({ enum: AutomationSkipReason, nullable: true })
  skipReason!: AutomationSkipReason | null;
  @ApiProperty() attempts!: number;
  @ApiProperty() maxAttempts!: number;
  @ApiProperty({ description: '0 when a person or a schedule started it.' })
  depth!: number;
  @ApiProperty() chainId!: string;
  @ApiProperty({ nullable: true }) parentRunId!: string | null;
  @ApiProperty() runAfter!: string;
  @ApiProperty({ nullable: true }) startedAt!: string | null;
  @ApiProperty({ nullable: true }) finishedAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(run: AutomationRun): AutomationRunResponseDto {
    return {
      id: run.id,
      handler: run.handler,
      status: run.status,
      trigger: run.trigger,
      recordType: run.recordType,
      recordId: run.recordId,
      payload: run.payload,
      result: run.result,
      error: run.error,
      skipReason: run.skipReason,
      attempts: run.attempts,
      maxAttempts: run.maxAttempts,
      depth: run.depth,
      chainId: run.chainId,
      parentRunId: run.parentRunId,
      runAfter: run.runAfter.toISOString(),
      startedAt: run.startedAt?.toISOString() ?? null,
      finishedAt: run.finishedAt?.toISOString() ?? null,
      createdAt: run.createdAt.toISOString(),
    };
  }
}

export class AutomationSummaryResponseDto {
  @ApiProperty() queued!: number;
  @ApiProperty() running!: number;
  @ApiProperty() succeeded!: number;
  @ApiProperty() failed!: number;
  @ApiProperty() skipped!: number;
}
