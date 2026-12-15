import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  MAX_CHECKLIST_ITEMS,
  MAX_INTAKE_QUESTIONS,
  MAX_MISSING_REPORT_DAYS,
  MAX_PLAN_ITEMS,
  MAX_PLAN_TEMPLATES,
  NAME_MAX_LENGTH,
  SHORT_TEXT_MAX_LENGTH,
} from '../../domain/constant';

import { PlanItemRequestDto } from './student-request.dto';

/** Intake questions per kind of file (19.03, 11.10). */
export class IntakeTemplatesRequestDto {
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_INTAKE_QUESTIONS)
  @IsString({ each: true })
  @MaxLength(SHORT_TEXT_MAX_LENGTH, { each: true })
  education?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_INTAKE_QUESTIONS)
  @IsString({ each: true })
  @MaxLength(SHORT_TEXT_MAX_LENGTH, { each: true })
  workshop?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_INTAKE_QUESTIONS)
  @IsString({ each: true })
  @MaxLength(SHORT_TEXT_MAX_LENGTH, { each: true })
  periodic?: string[];
}

export class PlanTemplateRequestDto {
  @ApiPropertyOptional({ format: 'uuid', description: 'Keep to update.' })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ example: 'Grade 12 base week' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ type: [PlanItemRequestDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_PLAN_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => PlanItemRequestDto)
  items!: PlanItemRequestDto[];
}

export class SaveEducationSettingsRequestDto {
  @ApiProperty({ minimum: 1, maximum: MAX_MISSING_REPORT_DAYS, example: 3 })
  @IsInt()
  @Min(1)
  @Max(MAX_MISSING_REPORT_DAYS)
  missingReportDays!: number;

  @ApiProperty()
  @IsBoolean()
  isPlanReviewRequired!: boolean;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMaxSize(MAX_CHECKLIST_ITEMS)
  @IsString({ each: true })
  @MinLength(1, { each: true })
  @MaxLength(SHORT_TEXT_MAX_LENGTH, { each: true })
  checklistItems!: string[];

  @ApiProperty({ type: IntakeTemplatesRequestDto })
  @ValidateNested()
  @Type(() => IntakeTemplatesRequestDto)
  intakeTemplates!: IntakeTemplatesRequestDto;

  @ApiProperty({ type: [PlanTemplateRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_PLAN_TEMPLATES)
  @ValidateNested({ each: true })
  @Type(() => PlanTemplateRequestDto)
  planTemplates!: PlanTemplateRequestDto[];
}
