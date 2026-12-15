import {
  EXAMPLE_PIPELINE_NAME,
  EXAMPLE_STAGE_NAME,
} from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

import {
  DEAL_MAX_PROBABILITY,
  PIPELINE_NAME_MAX_LENGTH,
  STAGE_MAX_COUNT,
  STAGE_MAX_STALE_DAYS,
  STAGE_NAME_MAX_LENGTH,
} from '../../domain/constant';
import { Pipeline, PipelineStage } from '../../domain/entity';
import { DealRequiredField } from '../../domain/enum';

export class StageRequestDto {
  @ApiPropertyOptional({
    description: 'Set to keep an existing stage; leave out for a new one.',
  })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ example: EXAMPLE_STAGE_NAME })
  @IsString()
  @MaxLength(STAGE_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ default: 0, description: 'Percent.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(DEAL_MAX_PROBABILITY)
  probability?: number;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Days without progress before a deal is stale.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(STAGE_MAX_STALE_DAYS)
  staleDays?: number | null;

  @ApiPropertyOptional({ enum: DealRequiredField, isArray: true })
  @IsOptional()
  @IsArray()
  @IsEnum(DealRequiredField, { each: true })
  requiredFields?: DealRequiredField[];
}

export class SavePipelineRequestDto {
  @ApiProperty({ example: EXAMPLE_PIPELINE_NAME })
  @IsString()
  @MaxLength(PIPELINE_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiProperty({
    type: [StageRequestDto],
    description: 'Stages in board order.',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(STAGE_MAX_COUNT)
  @ValidateNested({ each: true })
  @Type(() => StageRequestDto)
  stages!: StageRequestDto[];
}

export class StageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() sortOrder!: number;
  @ApiProperty() probability!: number;
  @ApiProperty({ nullable: true }) staleDays!: number | null;
  @ApiProperty({ enum: DealRequiredField, isArray: true })
  requiredFields!: DealRequiredField[];

  static fromEntity(stage: PipelineStage): StageResponseDto {
    return {
      id: stage.id,
      name: stage.name,
      sortOrder: stage.sortOrder,
      probability: stage.probability,
      staleDays: stage.staleDays,
      requiredFields: stage.requiredFields,
    };
  }
}

export class PipelineResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() isDefault!: boolean;
  @ApiProperty({ type: [StageResponseDto] }) stages!: StageResponseDto[];

  static fromEntity(
    pipeline: Pipeline,
    stages: PipelineStage[]
  ): PipelineResponseDto {
    return {
      id: pipeline.id,
      name: pipeline.name,
      isDefault: pipeline.isDefault,
      stages: stages
        .filter(stage => stage.pipelineId === pipeline.id)
        .map(stage => StageResponseDto.fromEntity(stage)),
    };
  }
}
