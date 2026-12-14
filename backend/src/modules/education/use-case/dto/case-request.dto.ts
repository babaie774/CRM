import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  MAX_CHECKLIST_ITEMS,
  MAX_PER_MONTH,
  MONTH_PATTERN,
  SHORT_TEXT_MAX_LENGTH,
  TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../../domain/constant';
import {
  CaseStatus,
  CaseTier,
  CaseType,
  GoalStatus,
  ServiceKind,
  ServiceStatus,
} from '../../domain/enum';

export class CaseListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: CaseStatus })
  @IsOptional()
  @IsEnum(CaseStatus)
  status?: CaseStatus;

  @ApiPropertyOptional({ enum: CaseType })
  @IsOptional()
  @IsEnum(CaseType)
  caseType?: CaseType;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  contactId?: string;
}

/** The file team (19.04); changing it keeps the whole history (19.12). */
export class CaseTeamRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  counselorUserId!: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  assistantUserId?: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  supervisorUserId?: string | null;
}

export class CreateCaseRequestDto extends CaseTeamRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  contactId!: string;

  @ApiProperty({ enum: CaseType })
  @IsEnum(CaseType)
  caseType!: CaseType;

  @ApiProperty({ example: 'University entrance exam coaching' })
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title!: string;

  @ApiPropertyOptional({ enum: CaseTier, default: CaseTier.STANDARD })
  @IsOptional()
  @IsEnum(CaseTier)
  tier?: CaseTier;

  @ApiPropertyOptional({
    description: 'Intake answers by question (19.03).',
    example: { 'Main goal': 'Rank under 1000' },
  })
  @IsOptional()
  @IsObject()
  intake?: Record<string, string>;

  @ApiProperty({ minimum: 0, maximum: MAX_PER_MONTH, example: 2 })
  @IsInt()
  @Min(0)
  @Max(MAX_PER_MONTH)
  sessionsPerMonth!: number;

  @ApiProperty({ minimum: 0, maximum: MAX_PER_MONTH, example: 4 })
  @IsInt()
  @Min(0)
  @Max(MAX_PER_MONTH)
  followUpsPerMonth!: number;

  @ApiProperty({ example: '2026-12-01' })
  @IsDateString()
  startsOn!: string;

  @ApiPropertyOptional({ example: '2027-06-30', nullable: true })
  @IsOptional()
  @IsDateString()
  endsOn?: string | null;
}

export class UpdateCaseRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  intake?: Record<string, string>;
}

export class TransferCaseRequestDto extends CaseTeamRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  note?: string;
}

export class SuspendCaseRequestDto {
  @ApiPropertyOptional({ example: '2027-01-15', nullable: true })
  @IsOptional()
  @IsDateString()
  until?: string | null;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX_LENGTH)
  note!: string;
}

export class RenewCaseRequestDto {
  @ApiProperty({ example: '2027-12-30' })
  @IsDateString()
  endsOn!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  note?: string;
}

/** Upgrade or downgrade (19.09); the price difference goes in the note. */
export class ChangeTierRequestDto {
  @ApiProperty({ enum: CaseTier })
  @IsEnum(CaseTier)
  tier!: CaseTier;

  @ApiProperty({ minimum: 0, maximum: MAX_PER_MONTH })
  @IsInt()
  @Min(0)
  @Max(MAX_PER_MONTH)
  sessionsPerMonth!: number;

  @ApiProperty({ minimum: 0, maximum: MAX_PER_MONTH })
  @IsInt()
  @Min(0)
  @Max(MAX_PER_MONTH)
  followUpsPerMonth!: number;

  @ApiPropertyOptional({ example: 'Price difference paid' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  note?: string;
}

export class CloseCaseRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SHORT_TEXT_MAX_LENGTH)
  reason!: string;
}

export class AddServiceRequestDto {
  @ApiProperty({ enum: ServiceKind })
  @IsEnum(ServiceKind)
  kind!: ServiceKind;

  @ApiProperty({ enum: ServiceStatus })
  @IsEnum(ServiceStatus)
  status!: ServiceStatus;

  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  deliveredOn!: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'For a compensation: the session the center cancelled.',
  })
  @IsOptional()
  @IsUUID()
  compensatesId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SHORT_TEXT_MAX_LENGTH)
  note?: string;
}

export class SaveGoalRequestDto {
  @ApiProperty({ example: '2026-12' })
  @Matches(MONTH_PATTERN)
  month!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  ownerUserId!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  actions?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  result?: string | null;

  @ApiPropertyOptional({ enum: GoalStatus })
  @IsOptional()
  @IsEnum(GoalStatus)
  status?: GoalStatus;
}

export class ChecklistMarkRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SHORT_TEXT_MAX_LENGTH)
  label!: string;

  @ApiProperty()
  @IsBoolean()
  isDone!: boolean;
}

export class ChecklistRequestDto {
  @ApiProperty({ type: [ChecklistMarkRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_CHECKLIST_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => ChecklistMarkRequestDto)
  items!: ChecklistMarkRequestDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  note?: string;
}

export class CommitmentsQueryRequestDto {
  @ApiPropertyOptional({ example: '2026-12', description: 'First month.' })
  @IsOptional()
  @Matches(MONTH_PATTERN)
  from?: string;

  @ApiPropertyOptional({ example: '2026-12', description: 'Last month.' })
  @IsOptional()
  @Matches(MONTH_PATTERN)
  to?: string;
}
