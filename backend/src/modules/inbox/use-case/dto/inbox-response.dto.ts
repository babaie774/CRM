import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  BotField,
  ChannelKind,
  ConversationEventKind,
  ConversationStatus,
  DeliveryStatus,
  MessageDirection,
} from '../../domain/enum';

export class BotQuestionResponseDto {
  @ApiProperty({ enum: BotField }) field!: BotField;
  @ApiProperty() prompt!: string;
}

export class ChannelResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: ChannelKind }) kind!: ChannelKind;
  @ApiProperty({ description: 'Webhook path, or the website chat token.' })
  token!: string;
  @ApiProperty() isActive!: boolean;
  @ApiProperty() isBotEnabled!: boolean;
  @ApiPropertyOptional({ nullable: true }) greeting!: string | null;
  @ApiPropertyOptional({ nullable: true }) handoffText!: string | null;
  @ApiProperty({ type: [BotQuestionResponseDto] })
  botQuestions!: BotQuestionResponseDto[];
  @ApiProperty({ type: [String] }) memberIds!: string[];
  @ApiProperty({
    type: [String],
    description: 'Secrets that are saved (values are never returned).',
  })
  savedSecrets!: string[];
  @ApiProperty({
    type: [String],
    description: 'Secrets still needed before it can send.',
  })
  missingSecrets!: string[];
}

export class ConversationItemResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() channelId!: string;
  @ApiProperty() channelName!: string;
  @ApiProperty({ enum: ChannelKind }) channelKind!: ChannelKind;
  @ApiPropertyOptional({ nullable: true }) visitorName!: string | null;
  @ApiPropertyOptional({ nullable: true }) visitorPhone!: string | null;
  @ApiPropertyOptional({ nullable: true }) contactId!: string | null;
  @ApiPropertyOptional({ nullable: true }) contactName!: string | null;
  @ApiPropertyOptional({ nullable: true }) leadId!: string | null;
  @ApiPropertyOptional({ nullable: true }) ownerUserId!: string | null;
  @ApiPropertyOptional({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ enum: ConversationStatus }) status!: ConversationStatus;
  @ApiProperty() lastMessageAt!: Date;
  @ApiProperty() lastPreview!: string;
  @ApiProperty() unreadCount!: number;
}

export class ConversationMessageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: MessageDirection }) direction!: MessageDirection;
  @ApiProperty() body!: string;
  @ApiPropertyOptional({ nullable: true }) authorName!: string | null;
  @ApiProperty({ enum: DeliveryStatus }) status!: DeliveryStatus;
  @ApiPropertyOptional({ nullable: true }) error!: string | null;
  @ApiProperty() createdAt!: Date;
}

export class ConversationEventResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ConversationEventKind }) kind!: ConversationEventKind;
  @ApiPropertyOptional({ nullable: true }) actorName!: string | null;
  @ApiPropertyOptional({ nullable: true }) fromName!: string | null;
  @ApiPropertyOptional({ nullable: true }) toName!: string | null;
  @ApiPropertyOptional({ nullable: true }) note!: string | null;
  @ApiProperty() createdAt!: Date;
}

export class ConversationDetailResponseDto extends ConversationItemResponseDto {
  @ApiProperty({ type: [ConversationMessageResponseDto] })
  messages!: ConversationMessageResponseDto[];
  @ApiProperty({ type: [ConversationEventResponseDto] })
  events!: ConversationEventResponseDto[];
  @ApiProperty() canReply!: boolean;
}

export class VisitorMessageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ description: 'true: the visitor wrote it.' }) isMine!: boolean;
  @ApiProperty() body!: string;
  @ApiProperty() createdAt!: Date;
}

export class VisitorChatResponseDto {
  @ApiProperty() channelName!: string;
  @ApiPropertyOptional({ nullable: true }) greeting!: string | null;
  @ApiProperty({ type: [VisitorMessageResponseDto] })
  messages!: VisitorMessageResponseDto[];
}

export class WebhookResponseDto {
  @ApiProperty() received!: number;
}
