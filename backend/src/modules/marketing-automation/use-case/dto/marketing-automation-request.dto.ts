import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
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
  MAX_ACTIONS,
  MAX_CONDITIONS,
  MAX_DUE_HOURS,
  MAX_ENROLL_AT_ONCE,
  MAX_RULE_DELAY_MINUTES,
  MAX_SEQUENCE_STEPS,
  MAX_STEP_DELAY_HOURS,
  MAX_VARIANT_PERCENT,
  NAME_MAX_LENGTH,
  TEXT_MAX_LENGTH,
  VALUE_MAX_LENGTH,
} from '../../domain/constant';
import {
  ConditionOperator,
  RuleActionType,
  RuleEntityType,
  RuleEvent,
  SegmentField,
} from '../../domain/enum';

export class RuleConditionRequestDto {
  @ApiProperty({ example: 'city', description: 'A field of the record type.' })
  @IsString()
  @MaxLength(VALUE_MAX_LENGTH)
  field!: string;

  @ApiProperty({ enum: ConditionOperator })
  @IsEnum(ConditionOperator)
  operator!: ConditionOperator;

  @ApiPropertyOptional({ nullable: true, example: 'Tehran' })
  @IsOptional()
  @IsString()
  @MaxLength(VALUE_MAX_LENGTH)
  value?: string | null;
}

export class RuleActionRequestDto {
  @ApiProperty({ enum: RuleActionType })
  @IsEnum(RuleActionType)
  type!: RuleActionType;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Task title or notification text.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  text?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description:
      'Who gets the task, alert or lead; empty means the record owner.',
  })
  @IsOptional()
  @IsUUID()
  userId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_DUE_HOURS)
  dueInHours?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  templateId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  sequenceId?: string | null;
}

export class SaveWorkflowRequestDto {
  @ApiProperty({ example: 'Call new Instagram leads in Tehran' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: RuleEntityType })
  @IsEnum(RuleEntityType)
  entityType!: RuleEntityType;

  @ApiProperty({ enum: RuleEvent })
  @IsEnum(RuleEvent)
  event!: RuleEvent;

  @ApiPropertyOptional({
    nullable: true,
    description: 'For updates: run only when this field changed.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(VALUE_MAX_LENGTH)
  watchField?: string | null;

  @ApiProperty({ type: [RuleConditionRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_CONDITIONS)
  @ValidateNested({ each: true })
  @Type(() => RuleConditionRequestDto)
  conditions!: RuleConditionRequestDto[];

  @ApiProperty({ type: [RuleActionRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_ACTIONS)
  @ValidateNested({ each: true })
  @Type(() => RuleActionRequestDto)
  actions!: RuleActionRequestDto[];

  @ApiPropertyOptional({
    type: [RuleActionRequestDto],
    description: 'Taken when the conditions fail (10.05).',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_ACTIONS)
  @ValidateNested({ each: true })
  @Type(() => RuleActionRequestDto)
  elseActions?: RuleActionRequestDto[];

  @ApiPropertyOptional({
    description: 'Wait this long, then test the conditions (10.04).',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_RULE_DELAY_MINUTES)
  delayMinutes?: number;

  @ApiPropertyOptional({ description: 'New workflows start off until tested.' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class TestWorkflowRequestDto {
  @ApiProperty({ description: 'A record of the workflow type to test on.' })
  @IsUUID()
  entityId!: string;
}

export class SequenceStepRequestDto extends RuleActionRequestDto {
  @ApiProperty({ example: 24 })
  @IsInt()
  @Min(0)
  @Max(MAX_STEP_DELAY_HOURS)
  delayHours!: number;
}

export class SaveSequenceRequestDto {
  @ApiProperty({ example: 'New lead follow-up' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ type: [SequenceStepRequestDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_SEQUENCE_STEPS)
  @ValidateNested({ each: true })
  @Type(() => SequenceStepRequestDto)
  steps!: SequenceStepRequestDto[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  stopOnReply?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class EnrollContactsRequestDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_ENROLL_AT_ONCE)
  @IsUUID('all', { each: true })
  contactIds!: string[];
}

export class SegmentConditionRequestDto {
  @ApiProperty({ enum: SegmentField })
  @IsEnum(SegmentField)
  field!: SegmentField;

  @ApiProperty({ example: 'Tehran' })
  @IsString()
  @MinLength(1)
  @MaxLength(VALUE_MAX_LENGTH)
  value!: string;
}

export class SaveSegmentRequestDto {
  @ApiProperty({ example: 'Tehran customers, no purchase in 30 days' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ type: [SegmentConditionRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_CONDITIONS)
  @ValidateNested({ each: true })
  @Type(() => SegmentConditionRequestDto)
  conditions!: SegmentConditionRequestDto[];
}

export class PreviewSegmentRequestDto {
  @ApiProperty({ type: [SegmentConditionRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_CONDITIONS)
  @ValidateNested({ each: true })
  @Type(() => SegmentConditionRequestDto)
  conditions!: SegmentConditionRequestDto[];
}

export class ScheduleMessageRequestDto {
  @ApiProperty({ example: 'Azar enrolment invite' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  campaignId?: string | null;

  @ApiProperty()
  @IsUUID()
  segmentId!: string;

  @ApiProperty()
  @IsUUID()
  templateId!: string;

  @ApiPropertyOptional({ nullable: true, description: 'Variant B (08.10).' })
  @IsOptional()
  @IsUUID()
  variantTemplateId?: string | null;

  @ApiPropertyOptional({ description: 'Share of recipients for variant B.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_VARIANT_PERCENT)
  variantPercent?: number;

  @ApiProperty({ example: '2026-12-20T09:00:00+03:30' })
  @IsDateString()
  scheduledAt!: string;
}
