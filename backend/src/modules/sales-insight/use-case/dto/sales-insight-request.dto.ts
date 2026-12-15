import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

import { TARGET_MAX_AMOUNT, TARGET_MAX_COUNT } from '../../domain/constant';

export class InsightRangeQueryRequestDto {
  @ApiProperty({ example: '2026-12-01', description: 'First day, inclusive.' })
  @IsDateString()
  from!: string;

  @ApiProperty({ example: '2026-12-14', description: 'Last day, inclusive.' })
  @IsDateString()
  to!: string;
}

export class StageInsightQueryRequestDto extends InsightRangeQueryRequestDto {
  @ApiProperty()
  @IsUUID()
  pipelineId!: string;
}

export class ForecastQueryRequestDto {
  @ApiPropertyOptional({ description: 'All pipelines when left out.' })
  @IsOptional()
  @IsUUID()
  pipelineId?: string;
}

export class SaveSalesTargetRequestDto {
  @ApiPropertyOptional({
    nullable: true,
    description: 'The expert; null or left out for the whole team.',
  })
  @IsOptional()
  @IsUUID()
  userId?: string | null;

  @ApiProperty({ example: '2026-12-01' })
  @IsDateString()
  startsOn!: string;

  @ApiProperty({ example: '2026-12-31' })
  @IsDateString()
  endsOn!: string;

  @ApiPropertyOptional({ nullable: true, description: 'Rials.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(TARGET_MAX_AMOUNT)
  wonAmount?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(TARGET_MAX_COUNT)
  wonDeals?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(TARGET_MAX_COUNT)
  convertedLeads?: number | null;
}
