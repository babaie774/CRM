import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import {
  EXAMPLE_DEAL_TITLE,
  EXAMPLE_LOST_REASON,
  EXAMPLE_REOPEN_REASON,
} from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  DEAL_COMPETITOR_MAX_LENGTH,
  DEAL_MAX_COMPETITORS,
  DEAL_MAX_PROBABILITY,
  DEAL_MAX_VALUE,
  DEAL_NOTES_MAX_LENGTH,
  DEAL_TEXT_MAX_LENGTH,
  DEAL_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { DealSortField, DealStatus } from '../../domain/enum';

export class SaveDealRequestDto {
  @ApiProperty({ example: EXAMPLE_DEAL_TITLE })
  @IsString()
  @MaxLength(DEAL_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty()
  @IsUUID()
  contactId!: string;

  @ApiPropertyOptional({
    description:
      'Create only: the pipeline; the default pipeline when left out.',
  })
  @IsOptional()
  @IsUUID()
  pipelineId?: string;

  @ApiPropertyOptional({
    description:
      'Create only: first stage of the pipeline when left out. Moves go through /move.',
  })
  @IsOptional()
  @IsUUID()
  stageId?: string;

  @ApiPropertyOptional({ nullable: true, description: 'Rials.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(DEAL_MAX_VALUE)
  value?: number | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Percent; empty means the stage default.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(DEAL_MAX_PROBABILITY)
  probability?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsDateString()
  expectedCloseDate?: string | null;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(DEAL_MAX_COMPETITORS)
  @IsString({ each: true })
  @MaxLength(DEAL_COMPETITOR_MAX_LENGTH, { each: true })
  competitors?: string[];

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(DEAL_NOTES_MAX_LENGTH)
  notes?: string | null;

  @ApiPropertyOptional({
    description: 'OWNER and MANAGER may give the deal to another user.',
  })
  @IsOptional()
  @IsUUID()
  ownerUserId?: string;
}

export class MoveDealRequestDto {
  @ApiProperty()
  @IsUUID()
  stageId!: string;
}

export class LoseDealRequestDto {
  @ApiProperty({ example: EXAMPLE_LOST_REASON })
  @IsString()
  @MaxLength(DEAL_TEXT_MAX_LENGTH)
  reason!: string;
}

export class ReopenDealRequestDto {
  @ApiProperty({ example: EXAMPLE_REOPEN_REASON })
  @IsString()
  @MaxLength(DEAL_TEXT_MAX_LENGTH)
  reason!: string;

  @ApiPropertyOptional({
    description:
      'Stage to reopen into; the last stage it was in when left out.',
  })
  @IsOptional()
  @IsUUID()
  stageId?: string;
}

export class BoardQueryRequestDto {
  @ApiPropertyOptional({ description: 'The default pipeline when left out.' })
  @IsOptional()
  @IsUUID()
  pipelineId?: string;
}

export class DealListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  pipelineId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  stageId?: string;

  @ApiPropertyOptional({ enum: DealStatus })
  @IsOptional()
  @IsEnum(DealStatus)
  status?: DealStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  ownerUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(DEAL_TITLE_MAX_LENGTH)
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  closeFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  closeTo?: string;

  @ApiPropertyOptional({
    description: 'Only open deals with no progress for their stage stale days.',
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isStale?: boolean;

  @ApiPropertyOptional({ enum: DealSortField })
  @IsOptional()
  @IsEnum(DealSortField)
  sortBy?: DealSortField;

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortDirection?: 'ASC' | 'DESC';
}
