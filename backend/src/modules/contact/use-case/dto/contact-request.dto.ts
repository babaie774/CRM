import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import { EXAMPLE_CONTACT_NAME } from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import {
  CONTACT_BULK_MAX_IDS,
  CONTACT_DESCRIPTION_MAX_LENGTH,
  CONTACT_IMPORT_MAX_ROWS,
  CONTACT_MAX_EMAILS,
  CONTACT_MAX_PHONES,
  CONTACT_MAX_MESSENGERS,
  CONTACT_MAX_TAGS,
  CONTACT_MESSENGER_MAX_LENGTH,
  CONTACT_NAME_MAX_LENGTH,
  CONTACT_PHONE_MAX_LENGTH,
  CONTACT_SHORT_TEXT_MAX_LENGTH,
  CONTACT_TAG_MAX_LENGTH,
  CONTACT_TEXT_MAX_LENGTH,
} from '../../domain/constant';
import {
  ContactBulkAction,
  ContactRole,
  ContactType,
  LifecycleStage,
  MessengerApp,
} from '../../domain/enum';

const toBoolean = ({ value }: { value: unknown }): unknown =>
  value === 'true' ? true : value === 'false' ? false : value;

/** A messenger user name or ID (01.03). */
export class ContactMessengerRequestDto {
  @ApiProperty({ enum: MessengerApp })
  @IsEnum(MessengerApp)
  app!: MessengerApp;

  @ApiProperty({ example: '@sara_ahmadi' })
  @IsString()
  @MaxLength(CONTACT_MESSENGER_MAX_LENGTH)
  handle!: string;
}

export class SaveContactRequestDto {
  @ApiProperty({ enum: ContactType })
  @IsEnum(ContactType)
  type!: ContactType;

  @ApiProperty({ example: EXAMPLE_CONTACT_NAME })
  @IsString()
  @MaxLength(CONTACT_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  organizationId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  jobTitle?: string;

  @ApiPropertyOptional({ type: [String], example: ['09121234567'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CONTACT_MAX_PHONES)
  @IsString({ each: true })
  @MaxLength(CONTACT_PHONE_MAX_LENGTH, { each: true })
  phones?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CONTACT_MAX_EMAILS)
  @IsEmail({}, { each: true })
  emails?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_TEXT_MAX_LENGTH)
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_PHONE_MAX_LENGTH)
  nationalId?: string;

  @ApiPropertyOptional({ example: '1990-05-21' })
  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @ApiPropertyOptional({ example: 'instagram' })
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  source?: string;

  @ApiPropertyOptional({ enum: LifecycleStage })
  @IsOptional()
  @IsEnum(LifecycleStage)
  lifecycleStage?: LifecycleStage;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CONTACT_MAX_TAGS)
  @IsString({ each: true })
  @MaxLength(CONTACT_TAG_MAX_LENGTH, { each: true })
  tags?: string[];

  @ApiPropertyOptional({
    enum: ContactRole,
    isArray: true,
    description:
      'Customer, employee, supplier, partner (23.06). Default customer.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(Object.values(ContactRole).length)
  @IsEnum(ContactRole, { each: true })
  roles?: ContactRole[];

  @ApiPropertyOptional({ type: () => [ContactMessengerRequestDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CONTACT_MAX_MESSENGERS)
  @ValidateNested({ each: true })
  @Type(() => ContactMessengerRequestDto)
  messengers?: ContactMessengerRequestDto[];

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  ownerUserId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_DESCRIPTION_MAX_LENGTH)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  hasMarketingConsent?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isDoNotContact?: boolean;
}

export class CreateContactRequestDto extends SaveContactRequestDto {
  @ApiPropertyOptional({
    description:
      'Save even when a contact with the same phone or email exists.',
  })
  @IsOptional()
  @IsBoolean()
  isDuplicateAllowed?: boolean;
}

export class ContactListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ description: 'Name, phone or email.' })
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  search?: string;

  @ApiPropertyOptional({ enum: ContactType })
  @IsOptional()
  @IsEnum(ContactType)
  type?: ContactType;

  @ApiPropertyOptional({ enum: LifecycleStage })
  @IsOptional()
  @IsEnum(LifecycleStage)
  lifecycleStage?: LifecycleStage;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_TAG_MAX_LENGTH)
  tag?: string;

  @ApiPropertyOptional({ enum: ContactRole })
  @IsOptional()
  @IsEnum(ContactRole)
  role?: ContactRole;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  ownerUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  source?: string;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}

export class ContactDuplicateQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_PHONE_MAX_LENGTH)
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Leave this contact out (when editing it).',
  })
  @IsOptional()
  @IsUUID()
  excludeId?: string;
}

export class MergeContactRequestDto {
  @ApiProperty({
    description:
      'This contact is merged into the one in the path, then deleted.',
  })
  @IsUUID()
  sourceId!: string;
}

export class ContactBulkRequestDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMaxSize(CONTACT_BULK_MAX_IDS)
  @IsUUID('all', { each: true })
  ids!: string[];

  @ApiProperty({ enum: ContactBulkAction })
  @IsEnum(ContactBulkAction)
  action!: ContactBulkAction;

  @ApiPropertyOptional({
    description: 'User id, tag or stage, depending on the action.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  value?: string;
}

export class ContactImportRowRequestDto {
  @ApiProperty()
  @IsString()
  @MaxLength(CONTACT_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ enum: ContactType })
  @IsOptional()
  @IsEnum(ContactType)
  type?: ContactType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_PHONE_MAX_LENGTH)
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_SHORT_TEXT_MAX_LENGTH)
  source?: string;

  @ApiPropertyOptional({ description: 'Comma separated.' })
  @IsOptional()
  @IsString()
  @MaxLength(CONTACT_TEXT_MAX_LENGTH)
  tags?: string;
}

export class ContactImportRequestDto {
  @ApiProperty({
    type: [ContactImportRowRequestDto],
    description: 'Rows parsed from Excel or CSV by the panel.',
  })
  @IsArray()
  @ArrayMaxSize(CONTACT_IMPORT_MAX_ROWS)
  @ValidateNested({ each: true })
  @Type(() => ContactImportRowRequestDto)
  rows!: ContactImportRowRequestDto[];

  @ApiPropertyOptional({
    description:
      'Rows whose phone or email already exists are skipped unless this is true.',
  })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isDuplicateAllowed?: boolean;
}

export class SaveContactRelationRequestDto {
  @ApiProperty()
  @IsUUID()
  relatedContactId!: string;

  @ApiProperty({ example: 'parent' })
  @IsString()
  @MaxLength(CONTACT_TAG_MAX_LENGTH)
  relationType!: string;
}
