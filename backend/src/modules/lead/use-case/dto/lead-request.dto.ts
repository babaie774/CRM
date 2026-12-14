import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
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
  LEAD_EMAIL_MAX_LENGTH,
  LEAD_MAX_BUDGET,
  LEAD_MAX_INTERESTS,
  LEAD_MAX_OBJECTIONS,
  LEAD_NAME_MAX_LENGTH,
  LEAD_NEED_MAX_LENGTH,
  LEAD_NOTE_MAX_LENGTH,
  LEAD_PHONE_MAX_LENGTH,
  LEAD_REASON_LABEL_MAX_LENGTH,
  LEAD_SCORE_MAX,
  LEAD_SCORE_MIN,
  LEAD_TEXT_MAX_LENGTH,
  LEAD_UTM_VALUE_MAX_LENGTH,
} from '../../domain/constant';
import {
  LeadQuality,
  LeadReadiness,
  LeadStatus,
  LeadTimeframe,
} from '../../domain/enum';

const toBoolean = ({ value }: { value: unknown }) =>
  value === 'true' || value === true;

export class LeadUtmRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_UTM_VALUE_MAX_LENGTH)
  source?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_UTM_VALUE_MAX_LENGTH)
  medium?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_UTM_VALUE_MAX_LENGTH)
  campaign?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_UTM_VALUE_MAX_LENGTH)
  term?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_UTM_VALUE_MAX_LENGTH)
  content?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_UTM_VALUE_MAX_LENGTH)
  referrer?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_UTM_VALUE_MAX_LENGTH)
  landingUrl?: string;
}

/** The details of a lead; every field may be left out on create. */
export class SaveLeadRequestDto {
  @ApiPropertyOptional({ example: 'instagram' })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_TEXT_MAX_LENGTH)
  source?: string;

  @ApiPropertyOptional({ nullable: true, description: 'Marketing campaign.' })
  @IsOptional()
  @IsUUID()
  campaignId?: string | null;

  @ApiPropertyOptional({ type: LeadUtmRequestDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LeadUtmRequestDto)
  utm?: LeadUtmRequestDto;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  referrerContactId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_TEXT_MAX_LENGTH)
  city?: string;

  @ApiPropertyOptional({ example: 'math' })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_TEXT_MAX_LENGTH)
  topic?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_NEED_MAX_LENGTH)
  need?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(LEAD_MAX_INTERESTS)
  @IsUUID('4', { each: true })
  interestProductIds?: string[];

  @ApiPropertyOptional({ type: [String], example: ['price'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(LEAD_MAX_OBJECTIONS)
  @IsString({ each: true })
  @MaxLength(LEAD_TEXT_MAX_LENGTH, { each: true })
  objections?: string[];

  @ApiPropertyOptional({ nullable: true, description: 'Rials.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(LEAD_MAX_BUDGET)
  budget?: number | null;

  @ApiPropertyOptional({ enum: LeadTimeframe, nullable: true })
  @IsOptional()
  @IsEnum(LeadTimeframe)
  timeframe?: LeadTimeframe | null;

  @ApiPropertyOptional({ enum: LeadReadiness, nullable: true })
  @IsOptional()
  @IsEnum(LeadReadiness)
  readiness?: LeadReadiness | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(LEAD_SCORE_MIN)
  @Max(LEAD_SCORE_MAX)
  manualScore?: number | null;

  @ApiPropertyOptional({ enum: LeadQuality })
  @IsOptional()
  @IsEnum(LeadQuality)
  quality?: LeadQuality;
}

export class CreateLeadRequestDto extends SaveLeadRequestDto {
  @ApiPropertyOptional({
    description: 'An existing contact; or give name and phone.',
  })
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_NAME_MAX_LENGTH)
  name?: string;

  @ApiPropertyOptional({ example: '09121234567' })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_PHONE_MAX_LENGTH)
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  @MaxLength(LEAD_EMAIL_MAX_LENGTH)
  email?: string;
}

export class LeadListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: LeadStatus })
  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;

  @ApiPropertyOptional({ enum: LeadQuality })
  @IsOptional()
  @IsEnum(LeadQuality)
  quality?: LeadQuality;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  ownerUserId?: string;

  @ApiPropertyOptional({ description: 'Only leads nobody has (the queue).' })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isUnassigned?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  campaignId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_TEXT_MAX_LENGTH)
  source?: string;
}

export class ChangeLeadStatusRequestDto {
  @ApiProperty({ enum: LeadStatus })
  @IsEnum(LeadStatus)
  status!: LeadStatus;

  @ApiPropertyOptional({ description: 'Required for lost.' })
  @IsOptional()
  @IsUUID()
  lostReasonId?: string;

  @ApiPropertyOptional({ description: 'Required to reopen a closed lead.' })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_NOTE_MAX_LENGTH)
  note?: string;
}

export class AssignLeadRequestDto {
  @ApiProperty({
    nullable: true,
    description: 'null sends it back to the queue.',
  })
  @IsOptional()
  @IsUUID()
  userId!: string | null;

  @ApiPropertyOptional({
    description: 'Required when it leaves another expert (03.09).',
  })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_NOTE_MAX_LENGTH)
  reason?: string;
}

export class TransferLeadsRequestDto {
  @ApiProperty()
  @IsUUID()
  fromUserId!: string;

  @ApiProperty({ nullable: true, description: 'null sends them to the queue.' })
  @IsOptional()
  @IsUUID()
  toUserId!: string | null;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(LEAD_NOTE_MAX_LENGTH)
  reason!: string;
}

export class SaveLostReasonRequestDto {
  @ApiProperty({ example: 'Price too high' })
  @IsString()
  @MinLength(1)
  @MaxLength(LEAD_REASON_LABEL_MAX_LENGTH)
  label!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
