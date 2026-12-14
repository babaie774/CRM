import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsBoolean,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  INBOX_BOT_QUESTIONS_MAX,
  INBOX_MEMBERS_MAX,
  INBOX_NAME_MAX_LENGTH,
  INBOX_NOTE_MAX_LENGTH,
  INBOX_PROMPT_MAX_LENGTH,
  INBOX_TEXT_MAX_LENGTH,
  VISITOR_ID_PATTERN,
} from '../../domain/constant';
import { BotField, ChannelKind, ConversationStatus } from '../../domain/enum';

const SECRET_MAX_LENGTH = 400;

export class BotQuestionRequestDto {
  @ApiProperty({ enum: BotField }) @IsEnum(BotField) field!: BotField;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(INBOX_PROMPT_MAX_LENGTH)
  prompt!: string;
}

/** Secrets; an empty or missing value keeps the saved one. */
export class ChannelCredentialsRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SECRET_MAX_LENGTH)
  botToken?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SECRET_MAX_LENGTH)
  phoneNumberId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SECRET_MAX_LENGTH)
  accessToken?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SECRET_MAX_LENGTH)
  verifyToken?: string;
}

export class SaveChannelRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(INBOX_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: ChannelKind, description: 'Fixed after creation.' })
  @IsEnum(ChannelKind)
  kind!: ChannelKind;

  @ApiProperty() @IsBoolean() isActive!: boolean;
  @ApiProperty() @IsBoolean() isBotEnabled!: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(INBOX_PROMPT_MAX_LENGTH)
  greeting?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(INBOX_PROMPT_MAX_LENGTH)
  handoffText?: string | null;

  @ApiProperty({ type: [BotQuestionRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => BotQuestionRequestDto)
  @ArrayMaxSize(INBOX_BOT_QUESTIONS_MAX)
  botQuestions!: BotQuestionRequestDto[];

  @ApiProperty({
    type: [String],
    description: 'Operators who take new chats in turn.',
  })
  @IsUUID('4', { each: true })
  @ArrayMaxSize(INBOX_MEMBERS_MAX)
  memberIds!: string[];

  @ApiPropertyOptional({ type: ChannelCredentialsRequestDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ChannelCredentialsRequestDto)
  credentials?: ChannelCredentialsRequestDto;
}

export class ConversationQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: ['mine', 'queue', 'all'] })
  @IsOptional()
  @IsIn(['mine', 'queue', 'all'])
  scope?: 'mine' | 'queue' | 'all';

  @ApiPropertyOptional({ enum: ConversationStatus })
  @IsOptional()
  @IsEnum(ConversationStatus)
  status?: ConversationStatus;

  @ApiPropertyOptional() @IsOptional() @IsUUID() channelId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INBOX_NAME_MAX_LENGTH)
  search?: string;
}

export class SendMessageRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(INBOX_TEXT_MAX_LENGTH)
  body!: string;

  @ApiPropertyOptional({
    description: 'true: an internal note the customer never sees.',
  })
  @IsOptional()
  @IsBoolean()
  isNote?: boolean;
}

export class TransferRequestDto {
  @ApiProperty() @IsUUID() userId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INBOX_NOTE_MAX_LENGTH)
  note?: string;
}

export class LinkContactRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;
}

export class VisitorMessageRequestDto {
  @ApiProperty({ description: 'Random id the browser keeps for this visitor.' })
  @Matches(VISITOR_ID_PATTERN)
  visitorId!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(INBOX_TEXT_MAX_LENGTH)
  text!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INBOX_NAME_MAX_LENGTH)
  name?: string;
}
