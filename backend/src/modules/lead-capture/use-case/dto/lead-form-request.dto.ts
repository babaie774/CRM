import { LeadUtmRequestDto } from '@modules/lead/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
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
