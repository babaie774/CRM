import { LeadUtmRequestDto } from '@modules/lead/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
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
  BOOKING_MAX_DAYS,
  BOOKING_MAX_MINUTES,
  BOOKING_MAX_USERS,
  BOOKING_MIN_MINUTES,
  BOOKING_TIME_PATTERN,
  LEAD_FORM_FIELD_MAX_LENGTH,
  LEAD_FORM_NAME_MAX_LENGTH,
  LEAD_FORM_NEED_MAX_LENGTH,
  LEAD_FORM_SOURCE_MAX_LENGTH,
  LEAD_FORM_TEXT_MAX_LENGTH,
  LEAD_FORM_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { FormFieldMode } from '../../domain/enum';

export class LeadFormFieldsRequestDto {
  @ApiProperty({ enum: FormFieldMode })
  @IsEnum(FormFieldMode)
  email!: FormFieldMode;

  @ApiProperty({ enum: FormFieldMode })
  @IsEnum(FormFieldMode)
  city!: FormFieldMode;

  @ApiProperty({
    enum: FormFieldMode,
    description: 'Free text: what they need.',
  })
  @IsEnum(FormFieldMode)
  need!: FormFieldMode;
}

const SATURDAY = 6;

/** Sales meeting booking on the last step of a form (25.05). */
export class LeadFormBookingRequestDto {
  @ApiProperty({ description: 'Staff the visitor can book with.' })
  @IsUUID('all', { each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(BOOKING_MAX_USERS)
  userIds!: string[];

  @ApiProperty({ description: 'Title of the appointment on the calendar.' })
  @IsString()
  @MinLength(1)
  @MaxLength(LEAD_FORM_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty({ minimum: BOOKING_MIN_MINUTES, maximum: BOOKING_MAX_MINUTES })
  @IsInt()
  @Min(BOOKING_MIN_MINUTES)
  @Max(BOOKING_MAX_MINUTES)
  minutes!: number;

  @ApiProperty({ minimum: 1, maximum: BOOKING_MAX_DAYS })
  @IsInt()
  @Min(1)
  @Max(BOOKING_MAX_DAYS)
  daysAhead!: number;

  @ApiProperty({ example: '09:00', description: 'Tehran time.' })
  @Matches(BOOKING_TIME_PATTERN)
  dayStart!: string;

  @ApiProperty({ example: '17:00', description: 'Tehran time.' })
  @Matches(BOOKING_TIME_PATTERN)
  dayEnd!: string;

  @ApiProperty({ description: '0 is Sunday, 6 is Saturday.', type: [Number] })
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(SATURDAY, { each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(SATURDAY + 1)
  weekdays!: number[];
}

export class SaveLeadFormRequestDto {
  @ApiProperty({ example: 'Site footer' })
  @IsString()
  @MinLength(1)
  @MaxLength(LEAD_FORM_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ description: 'Heading visitors see.' })
  @IsString()
  @MinLength(1)
  @MaxLength(LEAD_FORM_TITLE_MAX_LENGTH)
  title!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_FORM_TEXT_MAX_LENGTH)
  description?: string | null;

  @ApiProperty({ type: LeadFormFieldsRequestDto })
  @ValidateNested()
  @Type(() => LeadFormFieldsRequestDto)
  fields!: LeadFormFieldsRequestDto;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  campaignId?: string | null;

  @ApiPropertyOptional({ example: 'website' })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_FORM_SOURCE_MAX_LENGTH)
  source?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_FORM_TEXT_MAX_LENGTH)
  successMessage?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Name and phone first, saved at once; the rest next (25.04).',
  })
  @IsOptional()
  @IsBoolean()
  isMultiStep?: boolean;

  @ApiPropertyOptional({ type: LeadFormBookingRequestDto, nullable: true })
  @IsOptional()
  @ValidateNested()
  @Type(() => LeadFormBookingRequestDto)
  booking?: LeadFormBookingRequestDto | null;
}

/** What a visitor sends. Unknown keys are refused by the global pipe. */
export class SubmitLeadFormRequestDto {
  @ApiProperty()
  @IsString()
  @MaxLength(LEAD_FORM_FIELD_MAX_LENGTH)
  name!: string;

  @ApiProperty({ example: '09121234567' })
  @IsString()
  @MaxLength(LEAD_FORM_FIELD_MAX_LENGTH)
  phone!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  @MaxLength(LEAD_FORM_FIELD_MAX_LENGTH)
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_FORM_FIELD_MAX_LENGTH)
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_FORM_NEED_MAX_LENGTH)
  need?: string;

  @ApiPropertyOptional({ type: LeadUtmRequestDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LeadUtmRequestDto)
  utm?: LeadUtmRequestDto;

  @ApiPropertyOptional({ description: 'Hidden field; people leave it empty.' })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_FORM_FIELD_MAX_LENGTH)
  website?: string;

  @ApiPropertyOptional({ description: 'Epoch ms when the form was shown.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  renderedAt?: number;
}

/** A later step of a multi-step form (25.04). */
export class LeadFormStepRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_FORM_FIELD_MAX_LENGTH)
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_FORM_NEED_MAX_LENGTH)
  need?: string;
}

export class BookLeadFormSlotRequestDto {
  @ApiProperty({ description: 'Start of one of the offered free slots.' })
  @IsDateString()
  startsAt!: string;
}
