import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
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
  SD_DOC_ITEMS_MAX,
  SD_GROUP_CAPACITY_MAX,
  SD_KEY_MAX_LENGTH,
  SD_NOTE_MAX_LENGTH,
  SD_STEPS_MAX,
  SD_TEXT_MAX_LENGTH,
  SD_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import {
  AttendanceStatus,
  DocumentItemKind,
  DocumentRequestStatus,
  GroupSessionStatus,
  ServiceJobStatus,
} from '../../domain/enum';

const CREDIT_TOTAL_MAX = 1000;

export class ChecklistStepRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TITLE_MAX_LENGTH)
  label!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SD_NOTE_MAX_LENGTH)
  hint?: string;

  @ApiPropertyOptional({ description: 'Only on a job: who does this step.' })
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string;
}

export class SaveChecklistRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TITLE_MAX_LENGTH)
  name!: string;

  @ApiProperty({ type: [ChecklistStepRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => ChecklistStepRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(SD_STEPS_MAX)
  steps!: ChecklistStepRequestDto[];

  @ApiProperty() @IsBoolean() isActive!: boolean;
}

export class JobQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional() @IsOptional() @IsUUID() contactId?: string;

  @ApiPropertyOptional({ enum: ServiceJobStatus })
  @IsOptional()
  @IsEnum(ServiceJobStatus)
  status?: ServiceJobStatus;

  @ApiPropertyOptional({ enum: ['mine', 'all'], default: 'mine' })
  @IsOptional()
  @IsIn(['mine', 'all'])
  scope?: 'mine' | 'all';
}

export class CreateJobRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty() @IsUUID() contactId!: string;

  @ApiPropertyOptional({ description: 'Copies the steps of this checklist.' })
  @IsOptional()
  @IsUUID()
  checklistId?: string;

  @ApiPropertyOptional({ description: 'Defaults to the caller.' })
  @IsOptional()
  @IsUUID()
  ownerUserId?: string;

  @ApiPropertyOptional() @IsOptional() @IsDateString() dueAt?: string;

  @ApiPropertyOptional({ type: [ChecklistStepRequestDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ChecklistStepRequestDto)
  @ArrayMaxSize(SD_STEPS_MAX)
  steps?: ChecklistStepRequestDto[];

  @ApiProperty() @IsBoolean() needsConfirmation!: boolean;
}

export class StepUpdateRequestDto {
  @ApiProperty() @IsBoolean() isDone!: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SD_NOTE_MAX_LENGTH)
  result?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string;
}

export class CustomerAnswerRequestDto {
  @ApiProperty({ description: 'false = the customer disputes the service.' })
  @IsBoolean()
  isConfirmed!: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SD_NOTE_MAX_LENGTH)
  note?: string;
}

export class SaveSessionRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty() @IsDateString() startsAt!: string;
  @ApiProperty() @IsDateString() endsAt!: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(SD_GROUP_CAPACITY_MAX)
  capacity!: number;

  @ApiPropertyOptional() @IsOptional() @IsUUID() ownerUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SD_TITLE_MAX_LENGTH)
  place?: string;

  @ApiPropertyOptional({ enum: GroupSessionStatus })
  @IsOptional()
  @IsEnum(GroupSessionStatus)
  status?: GroupSessionStatus;
}

export class SessionQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ description: 'Sessions this contact is booked in.' })
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional({ description: 'Only sessions from now on.' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isUpcoming?: boolean;
}

export class AddAttendeeRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;

  @ApiPropertyOptional({ description: 'Take the session from this credit.' })
  @IsOptional()
  @IsUUID()
  creditId?: string;
}

export class AttendanceRequestDto {
  @ApiProperty({ enum: AttendanceStatus })
  @IsEnum(AttendanceStatus)
  status!: AttendanceStatus;
}

export class SaveCreditRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(CREDIT_TOTAL_MAX)
  total!: number;

  @ApiPropertyOptional() @IsOptional() @IsDateString() expiresAt?: string;
}

export class CreditQueryRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;
}

export class DocumentItemRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TITLE_MAX_LENGTH)
  label!: string;

  @ApiProperty({ enum: DocumentItemKind })
  @IsEnum(DocumentItemKind)
  kind!: DocumentItemKind;

  @ApiProperty() @IsBoolean() isRequired!: boolean;
}

export class CreateDocumentRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty() @IsUUID() contactId!: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() ownerUserId?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() dueAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SD_NOTE_MAX_LENGTH)
  note?: string;

  @ApiProperty({ type: [DocumentItemRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => DocumentItemRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(SD_DOC_ITEMS_MAX)
  items!: DocumentItemRequestDto[];
}

export class DocumentQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional() @IsOptional() @IsUUID() contactId?: string;

  @ApiPropertyOptional({ enum: DocumentRequestStatus })
  @IsOptional()
  @IsEnum(DocumentRequestStatus)
  status?: DocumentRequestStatus;
}

export class ReviewItemRequestDto {
  @ApiProperty() @IsBoolean() isAccepted!: boolean;

  @ApiPropertyOptional({ description: 'Required when rejecting.' })
  @IsOptional()
  @IsString()
  @MaxLength(SD_NOTE_MAX_LENGTH)
  note?: string;
}

export class ItemTextRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TEXT_MAX_LENGTH)
  text!: string;
}

export class ThreadQueryRequestDto {
  @ApiProperty({ example: 'service_job' })
  @IsString()
  @MaxLength(SD_KEY_MAX_LENGTH)
  relatedType!: string;

  @ApiProperty() @IsUUID() relatedId!: string;
}

export class ThreadPostRequestDto extends ThreadQueryRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SD_TEXT_MAX_LENGTH)
  body!: string;
}
