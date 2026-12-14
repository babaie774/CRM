import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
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
  LAST_DAY_INDEX,
  MAX_EXAM_LEVEL,
  MAX_EXAM_SCORE,
  MAX_MINUTES_PER_DAY,
  MAX_PLAN_ITEMS,
  MAX_REPORT_ENTRIES,
  MAX_TARGET_RANK,
  MAX_TEST_COUNT,
  NAME_MAX_LENGTH,
  SHORT_TEXT_MAX_LENGTH,
  TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../../domain/constant';
import {
  ChangeRequestStatus,
  PlanItemStatus,
  PlanStatus,
} from '../../domain/enum';

const MIN_EXAM_SCORE = -34;

export class SaveStudentProfileRequestDto {
  @ApiPropertyOptional({ example: '12', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_MAX_LENGTH)
  grade?: string | null;

  @ApiPropertyOptional({ example: 'Science', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_MAX_LENGTH)
  field?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_MAX_LENGTH)
  school?: string | null;

  @ApiPropertyOptional({ example: 'National entrance exam', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_MAX_LENGTH)
  targetExam?: string | null;

  @ApiPropertyOptional({ nullable: true, maximum: MAX_TARGET_RANK })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_TARGET_RANK)
  targetRank?: number | null;
}

export class SaveExamRequestDto {
  @ApiProperty({ example: 'Mock exam 5' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  examName!: string;

  @ApiProperty({ example: '2026-12-10' })
  @IsDateString()
  takenOn!: string;

  @ApiPropertyOptional({ nullable: true, description: 'Percent.' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(MIN_EXAM_SCORE)
  @Max(MAX_EXAM_SCORE)
  score?: number | null;

  @ApiPropertyOptional({ nullable: true, description: 'Level score.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_EXAM_LEVEL)
  level?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(SHORT_TEXT_MAX_LENGTH)
  note?: string | null;
}

/** Which parts of the child's record the parent sees in the portal (21.10). */
export class GuardianAccessRequestDto {
  @ApiProperty() @IsBoolean() canSeePlans!: boolean;
  @ApiProperty() @IsBoolean() canSeeReports!: boolean;
  @ApiProperty() @IsBoolean() canSeeProgress!: boolean;
  @ApiProperty() @IsBoolean() canSeeServices!: boolean;
}

export class AddGuardianRequestDto extends GuardianAccessRequestDto {
  @ApiProperty({ format: 'uuid', description: "The parent's contact." })
  @IsUUID()
  parentContactId!: string;
}

export class SaveProgressReportRequestDto {
  @ApiProperty({ example: 'December report' })
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX_LENGTH)
  summary!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  recommendations?: string | null;

  @ApiProperty({ description: 'Parents see it only once published (22.15).' })
  @IsBoolean()
  isPublished!: boolean;
}

export class PlanItemRequestDto {
  @ApiProperty({
    minimum: 0,
    maximum: LAST_DAY_INDEX,
    description: '0 = Saturday.',
  })
  @IsInt()
  @Min(0)
  @Max(LAST_DAY_INDEX)
  day!: number;

  @ApiProperty({ example: 'Math' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  subject!: string;

  @ApiProperty({ example: 'Chapter 3 tests' })
  @IsString()
  @MaxLength(SHORT_TEXT_MAX_LENGTH)
  activity!: string;

  @ApiProperty({ minimum: 0, maximum: MAX_MINUTES_PER_DAY, example: 90 })
  @IsInt()
  @Min(0)
  @Max(MAX_MINUTES_PER_DAY)
  minutes!: number;
}

export class PlanContentRequestDto {
  @ApiProperty({ example: 'Second week of December' })
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty({ example: '2026-12-12', description: 'A Saturday.' })
  @IsDateString()
  weekStart!: string;

  @ApiProperty({ type: [PlanItemRequestDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_PLAN_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => PlanItemRequestDto)
  items!: PlanItemRequestDto[];

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  note?: string | null;
}

export class CreatePlanRequestDto extends PlanContentRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  contactId!: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  caseId?: string | null;
}

export class PublishPlanRequestDto {
  @ApiPropertyOptional({
    nullable: true,
    example: '2026-12-19T04:30:00.000Z',
    description: 'Show it from this time on (25.28); empty = now.',
  })
  @IsOptional()
  @IsDateString()
  publishAt?: string | null;
}

export class ReviewPlanRequestDto {
  @ApiProperty({ description: 'false sends it back to the counselor.' })
  @IsBoolean()
  isApproved!: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  note?: string;
}

export class PlanListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional({ enum: PlanStatus })
  @IsOptional()
  @IsEnum(PlanStatus)
  status?: PlanStatus;
}

export class RequestListQueryRequestDto {
  @ApiPropertyOptional({ enum: ChangeRequestStatus })
  @IsOptional()
  @IsEnum(ChangeRequestStatus)
  status?: ChangeRequestStatus;
}

export class AnswerChangeRequestDto {
  @ApiProperty({
    enum: [ChangeRequestStatus.DONE, ChangeRequestStatus.REJECTED],
  })
  @IsIn([ChangeRequestStatus.DONE, ChangeRequestStatus.REJECTED])
  status!: ChangeRequestStatus;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX_LENGTH)
  answer!: string;
}

export class ReportEntryRequestDto {
  @ApiProperty({ minimum: 0, description: 'Index in the plan items.' })
  @IsInt()
  @Min(0)
  itemIndex!: number;

  @ApiProperty({ enum: PlanItemStatus })
  @IsEnum(PlanItemStatus)
  status!: PlanItemStatus;

  @ApiProperty({ minimum: 0, maximum: MAX_MINUTES_PER_DAY })
  @IsInt()
  @Min(0)
  @Max(MAX_MINUTES_PER_DAY)
  minutes!: number;

  @ApiProperty({ minimum: 0, maximum: MAX_TEST_COUNT })
  @IsInt()
  @Min(0)
  @Max(MAX_TEST_COUNT)
  correct!: number;

  @ApiProperty({ minimum: 0, maximum: MAX_TEST_COUNT })
  @IsInt()
  @Min(0)
  @Max(MAX_TEST_COUNT)
  wrong!: number;

  @ApiProperty({ minimum: 0, maximum: MAX_TEST_COUNT })
  @IsInt()
  @Min(0)
  @Max(MAX_TEST_COUNT)
  blank!: number;
}

export class SaveDailyReportRequestDto {
  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  reportDate!: string;

  @ApiProperty({ type: [ReportEntryRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_REPORT_ENTRIES)
  @ValidateNested({ each: true })
  @Type(() => ReportEntryRequestDto)
  entries!: ReportEntryRequestDto[];

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  summary?: string | null;

  @ApiPropertyOptional({ nullable: true, description: 'Why work fell behind.' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  delayReason?: string | null;
}

export class StaffDailyReportRequestDto extends SaveDailyReportRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  contactId!: string;
}

export class ReportListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({ description: 'Only reports with no feedback yet.' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  hasNoFeedback?: boolean;
}

export class FeedbackRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX_LENGTH)
  feedback!: string;
}

export class PortalChangeRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  planId!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX_LENGTH)
  text!: string;
}
