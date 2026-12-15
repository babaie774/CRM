import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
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
  EXTENSION_MAX_LENGTH,
  EXTERNAL_ID_MAX_LENGTH,
  MAX_COLLISION_MINUTES,
  MAX_EXTENSIONS,
  MAX_FOLLOW_UP_HOURS,
  MAX_RETENTION_DAYS,
  NOTE_MAX_LENGTH,
  NOTICE_MAX_LENGTH,
  PHONE_MAX_LENGTH,
  TOKEN_MAX_LENGTH,
  URL_MAX_LENGTH,
} from '../../domain/constant';
import {
  CallDirection,
  CallEventType,
  CallOutcome,
  CallStatus,
} from '../../domain/enum';

const HTTP_URL = /^https?:\/\/\S+$/;
const EXTENSION = /^[0-9*#]{1,20}$/;

export class CallExtensionRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  userId!: string;

  @ApiProperty({ example: '201' })
  @IsString()
  @Matches(EXTENSION)
  extension!: string;
}

export class SaveCallCenterSettingsRequestDto {
  @ApiPropertyOptional({
    nullable: true,
    example: 'https://pbx-bridge.example.com/dial',
    description: 'Click to call bridge; null turns dialing from the panel off.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(URL_MAX_LENGTH)
  @Matches(HTTP_URL)
  dialerUrl?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description:
      'Bearer token for the bridge. Leave out to keep, empty to clear.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(TOKEN_MAX_LENGTH)
  dialerToken?: string | null;

  @ApiProperty({ type: [CallExtensionRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_EXTENSIONS)
  @ValidateNested({ each: true })
  @Type(() => CallExtensionRequestDto)
  extensions!: CallExtensionRequestDto[];

  @ApiProperty({ minimum: 1, maximum: MAX_FOLLOW_UP_HOURS })
  @IsInt()
  @Min(1)
  @Max(MAX_FOLLOW_UP_HOURS)
  missedFollowUpHours!: number;

  @ApiProperty({ minimum: 0, maximum: MAX_COLLISION_MINUTES })
  @IsInt()
  @Min(0)
  @Max(MAX_COLLISION_MINUTES)
  collisionMinutes!: number;

  @ApiProperty()
  @IsBoolean()
  isRecordingEnabled!: boolean;

  @ApiPropertyOptional({
    nullable: true,
    minimum: 1,
    maximum: MAX_RETENTION_DAYS,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_RETENTION_DAYS)
  recordingRetentionDays?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(NOTICE_MAX_LENGTH)
  recordingNotice?: string | null;
}

/** What the phone system or its bridge posts for each step of a call (06.02). */
export class CallEventRequestDto {
  @ApiProperty({ enum: CallEventType })
  @IsEnum(CallEventType)
  event!: CallEventType;

  @ApiProperty({ description: "The phone system's id of the call." })
  @IsString()
  @MinLength(1)
  @MaxLength(EXTERNAL_ID_MAX_LENGTH)
  callId!: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'The CRM call id a click-to-call request sent to the bridge.',
  })
  @IsOptional()
  @IsUUID()
  crmCallId?: string;

  @ApiPropertyOptional({
    enum: CallDirection,
    description: 'Needed on ringing.',
  })
  @IsOptional()
  @IsEnum(CallDirection)
  direction?: CallDirection;

  @ApiPropertyOptional({ example: '09121234567' })
  @IsOptional()
  @IsString()
  @MaxLength(PHONE_MAX_LENGTH)
  from?: string;

  @ApiPropertyOptional({ example: '02188776655' })
  @IsOptional()
  @IsString()
  @MaxLength(PHONE_MAX_LENGTH)
  to?: string;

  @ApiPropertyOptional({ example: '201' })
  @IsOptional()
  @IsString()
  @MaxLength(EXTENSION_MAX_LENGTH)
  extension?: string;

  @ApiPropertyOptional({ description: 'When it happened; now when left out.' })
  @IsOptional()
  @IsDateString()
  at?: string;

  @ApiPropertyOptional({ description: 'On recording: where the file is.' })
  @IsOptional()
  @IsString()
  @MaxLength(URL_MAX_LENGTH)
  @Matches(HTTP_URL)
  recordingUrl?: string;
}

export class CallListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: CallDirection })
  @IsOptional()
  @IsEnum(CallDirection)
  direction?: CallDirection;

  @ApiPropertyOptional({ enum: CallStatus })
  @IsOptional()
  @IsEnum(CallStatus)
  status?: CallStatus;

  @ApiPropertyOptional({ enum: CallOutcome })
  @IsOptional()
  @IsEnum(CallOutcome)
  outcome?: CallOutcome;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional({ description: 'Ended or missed calls with no result.' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  needsResult?: boolean;
}

export class DialRequestDto {
  @ApiPropertyOptional({ example: '09121234567' })
  @IsOptional()
  @IsString()
  @MaxLength(PHONE_MAX_LENGTH)
  number?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Dial this contact; its first phone when number is left out.',
  })
  @IsOptional()
  @IsUUID()
  contactId?: string;
}

export class CallResultRequestDto {
  @ApiProperty({ enum: CallOutcome })
  @IsEnum(CallOutcome)
  outcome!: CallOutcome;

  @ApiPropertyOptional({ maxLength: NOTE_MAX_LENGTH })
  @IsOptional()
  @IsString()
  @MaxLength(NOTE_MAX_LENGTH)
  note?: string;

  @ApiPropertyOptional({
    description: 'Needed when the outcome is needs_follow_up.',
  })
  @IsOptional()
  @IsDateString()
  nextActionAt?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  nextActionUserId?: string;
}

export class TransferCallRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  userId!: string;

  @ApiPropertyOptional({ maxLength: NOTE_MAX_LENGTH })
  @IsOptional()
  @IsString()
  @MaxLength(NOTE_MAX_LENGTH)
  note?: string;
}

export class CallStatsQueryRequestDto {
  @ApiProperty({ example: '2026-12-01' })
  @IsDateString()
  from!: string;

  @ApiProperty({ example: '2026-12-31', description: 'Inclusive.' })
  @IsDateString()
  to!: string;
}
