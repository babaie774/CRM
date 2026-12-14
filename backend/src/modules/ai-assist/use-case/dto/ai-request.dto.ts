import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  LABEL_MAX_LENGTH,
  MAX_CRITERIA,
  MODEL_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  QUESTION_MAX_LENGTH,
  SECRET_MAX_LENGTH,
  URL_MAX_LENGTH,
} from '../../domain/constant';
import { AiReviewStatus, DraftPurpose } from '../../domain/enum';

const KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;
const MAX_WEIGHT = 10;

export class QualityCriterionRequestDto {
  @ApiProperty({ example: 'greeting' }) @Matches(KEY_PATTERN) key!: string;

  @ApiProperty({ example: 'Greets and names the company' })
  @IsString()
  @MinLength(1)
  @MaxLength(LABEL_MAX_LENGTH)
  label!: string;

  @ApiProperty({ minimum: 1, maximum: MAX_WEIGHT })
  @IsInt()
  @Min(1)
  @Max(MAX_WEIGHT)
  weight!: number;
}

export class SaveAiSettingsRequestDto {
  @ApiProperty() @IsBoolean() isEnabled!: boolean;

  @ApiPropertyOptional({
    nullable: true,
    example: 'https://api.example.ir/v1',
    description: 'Base URL of an OpenAI-style API.',
  })
  @IsOptional()
  @IsUrl({ require_tld: false, protocols: ['http', 'https'] })
  @MaxLength(URL_MAX_LENGTH)
  baseUrl?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Leave out to keep the saved key; null removes it.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(SECRET_MAX_LENGTH)
  apiKey?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'gpt-4o-mini' })
  @IsOptional()
  @IsString()
  @MaxLength(MODEL_MAX_LENGTH)
  chatModel?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'whisper-1' })
  @IsOptional()
  @IsString()
  @MaxLength(MODEL_MAX_LENGTH)
  transcribeModel?: string | null;

  @ApiProperty({ type: [QualityCriterionRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_CRITERIA)
  @ValidateNested({ each: true })
  @Type(() => QualityCriterionRequestDto)
  qualityCriteria!: QualityCriterionRequestDto[];
}

export class ReviewInsightRequestDto {
  @ApiProperty({
    enum: [
      AiReviewStatus.ACCEPTED,
      AiReviewStatus.EDITED,
      AiReviewStatus.REJECTED,
    ],
  })
  @IsIn([
    AiReviewStatus.ACCEPTED,
    AiReviewStatus.EDITED,
    AiReviewStatus.REJECTED,
  ])
  status!: AiReviewStatus;

  @ApiPropertyOptional({
    description:
      'The corrected output, same shape as output; needed for edited.',
  })
  @IsOptional()
  @IsObject()
  editedOutput?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(NOTE_MAX_LENGTH)
  note?: string;
}

export class DraftRequestDto {
  @ApiPropertyOptional() @IsOptional() @IsUUID() leadId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() dealId?: string;

  @ApiProperty({ enum: DraftPurpose })
  @IsEnum(DraftPurpose)
  purpose!: DraftPurpose;

  @ApiPropertyOptional({ description: 'Anything the writer should know.' })
  @IsOptional()
  @IsString()
  @MaxLength(NOTE_MAX_LENGTH)
  note?: string;
}

export class ReportQuestionRequestDto {
  @ApiProperty({ example: 'Why did team two sell less this week?' })
  @IsString()
  @MinLength(3)
  @MaxLength(QUESTION_MAX_LENGTH)
  question!: string;

  @ApiPropertyOptional({
    description: 'Start of the period; default 7 days ago.',
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: 'End of the period; default now.' })
  @IsOptional()
  @IsDateString()
  to?: string;
}

export class TranscriptQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ description: 'Words to find in call transcripts.' })
  @IsOptional()
  @IsString()
  @MaxLength(LABEL_MAX_LENGTH)
  search?: string;
}
