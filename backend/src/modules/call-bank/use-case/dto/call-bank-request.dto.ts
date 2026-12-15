import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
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
  MAX_ACTIVATE,
  MAX_IMPORT_ROWS,
  MAX_LIST_CODES,
  MAX_LIST_FIELDS,
  MAX_LOCK_MINUTES,
  MAX_RETRY_HOURS,
  MAX_TASK_DAYS,
  NAME_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  VALUE_MAX_LENGTH,
} from '../../domain/constant';
import { BankRecordStatus, CallListKind } from '../../domain/enum';

const KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;
const LABEL_MAX_LENGTH = 80;

export class ListFieldRequestDto {
  @ApiProperty({ example: 'grade' }) @Matches(KEY_PATTERN) key!: string;

  @ApiProperty({ example: 'Grade' })
  @IsString()
  @MinLength(1)
  @MaxLength(LABEL_MAX_LENGTH)
  label!: string;

  @ApiProperty({ description: 'Must be filled before sales (raw lists).' })
  @IsBoolean()
  isRequired!: boolean;
}

export class OutcomeCodeRequestDto {
  @ApiProperty({ example: 'call_later' }) @Matches(KEY_PATTERN) key!: string;

  @ApiProperty({ example: 'Call later' })
  @IsString()
  @MinLength(1)
  @MaxLength(LABEL_MAX_LENGTH)
  label!: string;

  @ApiProperty() @IsBoolean() isClosing!: boolean;
  @ApiProperty() @IsBoolean() isToSales!: boolean;
  @ApiProperty() @IsBoolean() isDoNotContact!: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_RETRY_HOURS)
  retryInHours?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_TASK_DAYS)
  taskInDays?: number | null;
}

export class SaveCallListRequestDto {
  @ApiProperty({ example: 'Grade 11, Tehran' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: CallListKind })
  @IsEnum(CallListKind)
  kind!: CallListKind;

  @ApiProperty({ type: [ListFieldRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => ListFieldRequestDto)
  @ArrayMaxSize(MAX_LIST_FIELDS)
  fields!: ListFieldRequestDto[];

  @ApiPropertyOptional({
    type: [OutcomeCodeRequestDto],
    description: 'Left out on create: the default codes.',
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => OutcomeCodeRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_LIST_CODES)
  codes?: OutcomeCodeRequestDto[];

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(1)
  @Max(MAX_LOCK_MINUTES)
  lockMinutes!: number;

  @ApiProperty() @IsBoolean() isAssignToCaller!: boolean;

  @ApiPropertyOptional() @IsOptional() @IsBoolean() isArchived?: boolean;
}

export class ImportRowRequestDto {
  @ApiProperty({ example: '+98 912 345 6789' })
  @IsString()
  @MaxLength(VALUE_MAX_LENGTH)
  phone!: string;

  @ApiPropertyOptional() @IsOptional() @IsString() name?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() parentPhone?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string | null;

  @ApiPropertyOptional({
    description: 'Values by list field key; unknown keys are dropped.',
    example: { grade: '11' },
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, string>;
}

export class ImportRequestDto {
  @ApiProperty({
    type: [ImportRowRequestDto],
    description:
      'Already mapped by the panel (27.03); send a big file in chunks.',
  })
  @ValidateNested({ each: true })
  @Type(() => ImportRowRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_IMPORT_ROWS)
  rows!: ImportRowRequestDto[];
}

export class ActivateRequestDto {
  @ApiProperty({ example: 5000 })
  @IsInt()
  @Min(1)
  @Max(MAX_ACTIVATE)
  count!: number;
}

export class RecordQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: BankRecordStatus })
  @IsOptional()
  @IsEnum(BankRecordStatus)
  status?: BankRecordStatus;

  @ApiPropertyOptional({ description: 'Phone prefix or part of the name.' })
  @IsOptional()
  @IsString()
  @MaxLength(LABEL_MAX_LENGTH)
  search?: string;
}

export class NextRecordRequestDto {
  @ApiPropertyOptional({ description: 'Any active list when left out.' })
  @IsOptional()
  @IsUUID()
  listId?: string;
}

export class SaveResultRequestDto {
  @ApiProperty({ example: 'call_later' }) @Matches(KEY_PATTERN) code!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(NOTE_MAX_LENGTH)
  note?: string;

  @ApiPropertyOptional({ description: 'Field values found on the call.' })
  @IsOptional()
  @IsObject()
  data?: Record<string, string>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(NAME_MAX_LENGTH)
  name?: string;
}

export class HandoverRequestDto {
  @ApiProperty() @IsUUID() fromUserId!: string;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Null: leads go back to the team queue; tasks stay put.',
  })
  @IsOptional()
  @IsUUID()
  toUserId?: string | null;
}

export class ListQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isArchivedToo?: boolean;
}
