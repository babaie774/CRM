import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  SURVEY_COMMENT_MAX_LENGTH,
  SURVEY_SCORE_MAX,
  SURVEY_SCORE_MIN,
  SURVEY_TEXT_MAX_LENGTH,
  SurveyTrigger,
} from '../../domain/constant';

const SUMMARY_DAYS_MAX = 365;

export class SaveSurveySettingsRequestDto {
  @ApiProperty() @IsBoolean() afterInvoicePaid!: boolean;
  @ApiProperty() @IsBoolean() afterVisitClosed!: boolean;
  @ApiProperty() @IsBoolean() afterTicketClosed!: boolean;
  @ApiProperty() @IsBoolean() afterAppointmentAttended!: boolean;

  @ApiProperty({ description: 'SMS text; must contain {link}.' })
  @IsString()
  @MaxLength(SURVEY_TEXT_MAX_LENGTH)
  messageText!: string;
}

export class SurveySettingsResponseDto extends SaveSurveySettingsRequestDto {}

export class SurveySummaryQueryRequestDto {
  @ApiPropertyOptional({ default: 30, maximum: SUMMARY_DAYS_MAX })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(SUMMARY_DAYS_MAX)
  days?: number;
}

export class SurveyAnswerListQueryRequestDto extends PageQueryRequestDto {}

export class SurveyTriggerSummaryResponseDto {
  @ApiProperty({ enum: SurveyTrigger }) trigger!: SurveyTrigger;
  @ApiProperty() answered!: number;
  @ApiProperty({ type: Number, nullable: true }) averageScore!: number | null;
}

export class SurveySummaryResponseDto {
  @ApiProperty() sent!: number;
  @ApiProperty() answered!: number;
  @ApiProperty({ type: Number, nullable: true }) averageScore!: number | null;
  @ApiProperty({ type: [Number], description: 'Answers per score 1 to 5.' })
  scoreCounts!: number[];
  @ApiProperty({ type: [SurveyTriggerSummaryResponseDto] })
  byTrigger!: SurveyTriggerSummaryResponseDto[];
}

export class SurveyAnswerResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: SurveyTrigger }) trigger!: SurveyTrigger;
  @ApiProperty() relatedId!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() score!: number;
  @ApiProperty({ nullable: true }) comment!: string | null;
  @ApiProperty() sentAt!: string;
  @ApiProperty() answeredAt!: string;
}

export class SurveyAnswerRequestDto {
  @ApiProperty({ minimum: SURVEY_SCORE_MIN, maximum: SURVEY_SCORE_MAX })
  @IsInt()
  @Min(SURVEY_SCORE_MIN)
  @Max(SURVEY_SCORE_MAX)
  score!: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(SURVEY_COMMENT_MAX_LENGTH)
  comment?: string | null;
}

export class PublicSurveyResponseDto {
  @ApiProperty() businessName!: string;
  @ApiProperty({ enum: SurveyTrigger }) trigger!: SurveyTrigger;
  @ApiProperty() isAnswered!: boolean;
  @ApiProperty({ type: Number, nullable: true }) score!: number | null;
}
