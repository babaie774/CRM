import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import {
  EXAMPLE_TEMPLATE_BODY,
  EXAMPLE_TEMPLATE_NAME,
  EXAMPLE_TEMPLATE_VARIABLES,
} from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import {
  BULK_SMS_MAX_CONTACTS,
  MESSAGE_BODY_MAX_LENGTH,
  MESSAGE_RECIPIENT_MAX_LENGTH,
  MESSAGE_RELATED_TYPE_MAX_LENGTH,
  TEMPLATE_NAME_MAX_LENGTH,
  TEMPLATE_SUBJECT_MAX_LENGTH,
} from '../../domain/constant';
import { MessageLog, MessageTemplate } from '../../domain/entity';
import { MessageChannel, MessageStatus } from '../../domain/enum';
import { listPlaceholders } from '../../domain/util';

export class SaveMessageTemplateRequestDto {
  @ApiProperty({ example: EXAMPLE_TEMPLATE_NAME })
  @IsString()
  @MaxLength(TEMPLATE_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: MessageChannel })
  @IsEnum(MessageChannel)
  channel!: MessageChannel;

  @ApiPropertyOptional({ description: 'Email only.' })
  @IsOptional()
  @IsString()
  @MaxLength(TEMPLATE_SUBJECT_MAX_LENGTH)
  subject?: string;

  @ApiProperty({
    example: EXAMPLE_TEMPLATE_BODY,
    description: 'Placeholders like {{name}}; name is filled from the contact.',
  })
  @IsString()
  @MaxLength(MESSAGE_BODY_MAX_LENGTH)
  body!: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class MessageTemplateResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: MessageChannel }) channel!: MessageChannel;
  @ApiProperty({ nullable: true }) subject!: string | null;
  @ApiProperty() body!: string;
  @ApiProperty({ type: [String] }) placeholders!: string[];
  @ApiProperty() isActive!: boolean;

  static fromEntity(template: MessageTemplate): MessageTemplateResponseDto {
    return {
      id: template.id,
      name: template.name,
      channel: template.channel,
      subject: template.subject,
      body: template.body,
      placeholders: listPlaceholders(
        `${template.subject ?? ''} ${template.body}`
      ),
      isActive: template.isActive,
    };
  }
}

export class SendSmsRequestDto {
  @ApiPropertyOptional({
    description: "Defaults to the contact's first phone.",
  })
  @IsOptional()
  @IsString()
  @MaxLength(MESSAGE_RECIPIENT_MAX_LENGTH)
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional({ description: 'Either a template or a text.' })
  @IsOptional()
  @IsUUID()
  templateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MESSAGE_BODY_MAX_LENGTH)
  text?: string;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: { type: 'string' },
    example: EXAMPLE_TEMPLATE_VARIABLES,
  })
  @IsOptional()
  @IsObject()
  variables?: Record<string, string>;

  @ApiPropertyOptional({ example: 'ticket' })
  @IsOptional()
  @IsString()
  @MaxLength(MESSAGE_RELATED_TYPE_MAX_LENGTH)
  relatedType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  relatedId?: string;
}

export class MessageLogQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MESSAGE_RELATED_TYPE_MAX_LENGTH)
  relatedType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  relatedId?: string;

  @ApiPropertyOptional({ enum: MessageChannel })
  @IsOptional()
  @IsEnum(MessageChannel)
  channel?: MessageChannel;
}

export class MessageLogResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: MessageChannel }) channel!: MessageChannel;
  @ApiProperty() recipient!: string;
  @ApiProperty({ nullable: true }) subject!: string | null;
  @ApiProperty() body!: string;
  @ApiProperty({ enum: MessageStatus }) status!: MessageStatus;
  @ApiProperty({ nullable: true }) error!: string | null;
  @ApiProperty({ nullable: true }) contactId!: string | null;
  @ApiProperty({ nullable: true }) templateId!: string | null;
  @ApiProperty({ nullable: true }) sentByUserId!: string | null;
  @ApiProperty({ nullable: true }) relatedType!: string | null;
  @ApiProperty({ nullable: true }) relatedId!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(log: MessageLog): MessageLogResponseDto {
    return {
      id: log.id,
      channel: log.channel,
      recipient: log.recipient,
      subject: log.subject,
      body: log.body,
      status: log.status,
      error: log.error,
      contactId: log.contactId,
      templateId: log.templateId,
      sentByUserId: log.sentByUserId,
      relatedType: log.relatedType,
      relatedId: log.relatedId,
      createdAt: log.createdAt.toISOString(),
    };
  }
}

export class BulkSmsRequestDto {
  @ApiProperty({ type: [String], maxItems: BULK_SMS_MAX_CONTACTS })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(BULK_SMS_MAX_CONTACTS)
  @IsUUID('all', { each: true })
  contactIds!: string[];

  @ApiPropertyOptional({ description: 'Either a template or a text.' })
  @IsOptional()
  @IsUUID()
  templateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MESSAGE_BODY_MAX_LENGTH)
  text?: string;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: { type: 'string' },
    description: 'Same for every contact; {{name}} is filled per contact.',
  })
  @IsOptional()
  @IsObject()
  variables?: Record<string, string>;
}

export class BulkSmsResultResponseDto {
  @ApiProperty({ description: 'SMS put in the queue; the worker sends them.' })
  queuedCount!: number;

  @ApiProperty({
    description:
      'Contacts without a phone, marked do-not-contact or not visible.',
  })
  skippedCount!: number;
}
