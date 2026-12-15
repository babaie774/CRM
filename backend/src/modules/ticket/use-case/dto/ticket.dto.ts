import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import {
  EXAMPLE_TICKET_MESSAGE,
  EXAMPLE_TICKET_SUBJECT,
} from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  TICKET_REASON_MAX_LENGTH,
  TICKET_SATISFACTION_MAX,
  TICKET_SATISFACTION_MIN,
  TICKET_SUBJECT_MAX_LENGTH,
  TICKET_TEXT_MAX_LENGTH,
} from '../../domain/constant';
import { Ticket, TicketMessage } from '../../domain/entity';
import {
  TicketChannel,
  TicketPriority,
  TicketStatus,
  TicketView,
} from '../../domain/enum';
import { isSlaBreached } from '../../domain/util';

export class CreateTicketRequestDto {
  @ApiProperty({ example: EXAMPLE_TICKET_SUBJECT })
  @IsString()
  @MaxLength(TICKET_SUBJECT_MAX_LENGTH)
  subject!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TICKET_TEXT_MAX_LENGTH)
  description?: string;

  @ApiPropertyOptional({ enum: TicketPriority })
  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @ApiPropertyOptional({ enum: TicketChannel })
  @IsOptional()
  @IsEnum(TicketChannel)
  channel?: TicketChannel;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  categoryId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  contactId?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: "Empty = the category's default owner, or the shared queue.",
  })
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string | null;
}

export class UpdateTicketRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TICKET_SUBJECT_MAX_LENGTH)
  subject?: string;

  @ApiPropertyOptional({ enum: TicketPriority })
  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  categoryId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  contactId?: string | null;
}

export class AssignTicketRequestDto {
  @ApiProperty({
    nullable: true,
    description: 'null puts it back in the queue.',
  })
  @IsOptional()
  @IsUUID()
  assigneeUserId!: string | null;
}

export class ChangeTicketStatusRequestDto {
  @ApiProperty({ enum: TicketStatus })
  @IsEnum(TicketStatus)
  status!: TicketStatus;
}

export class EscalateTicketRequestDto {
  @ApiPropertyOptional({ description: 'New owner, usually a manager (20.05).' })
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string;

  @ApiPropertyOptional({ description: 'Why, saved as an internal note.' })
  @IsOptional()
  @IsString()
  @MaxLength(TICKET_TEXT_MAX_LENGTH)
  note?: string;
}

export class AddTicketMessageRequestDto {
  @ApiProperty({ example: EXAMPLE_TICKET_MESSAGE })
  @IsString()
  @MaxLength(TICKET_TEXT_MAX_LENGTH)
  body!: string;

  @ApiPropertyOptional({
    default: false,
    description: 'Staff-only note, never shown to the customer (20.10).',
  })
  @IsOptional()
  @IsBoolean()
  isInternal?: boolean;
}

export class RateTicketRequestDto {
  @ApiProperty({
    minimum: TICKET_SATISFACTION_MIN,
    maximum: TICKET_SATISFACTION_MAX,
  })
  @IsInt()
  @Min(TICKET_SATISFACTION_MIN)
  @Max(TICKET_SATISFACTION_MAX)
  score!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TICKET_TEXT_MAX_LENGTH)
  comment?: string;

  @ApiPropertyOptional({ description: 'Why the customer was unhappy (20.08).' })
  @IsOptional()
  @IsString()
  @MaxLength(TICKET_REASON_MAX_LENGTH)
  dissatisfactionReason?: string;
}

export class TicketListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: TicketView, default: TicketView.ACTIVE })
  @IsOptional()
  @IsEnum(TicketView)
  view: TicketView = TicketView.ACTIVE;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string;

  @ApiPropertyOptional({ enum: TicketPriority })
  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @ApiPropertyOptional({ description: 'Subject text or ticket number.' })
  @IsOptional()
  @IsString()
  @MaxLength(TICKET_SUBJECT_MAX_LENGTH)
  search?: string;
}

export interface TicketNames {
  assigneeName: string | null;
  contactName: string | null;
  categoryName: string | null;
}

export class TicketResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() number!: number;
  @ApiProperty() subject!: string;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty({ enum: TicketStatus }) status!: TicketStatus;
  @ApiProperty({ enum: TicketPriority }) priority!: TicketPriority;
  @ApiProperty({ enum: TicketChannel }) channel!: TicketChannel;
  @ApiProperty({ nullable: true }) categoryId!: string | null;
  @ApiProperty({ nullable: true }) categoryName!: string | null;
  @ApiProperty({ nullable: true }) contactId!: string | null;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) assigneeUserId!: string | null;
  @ApiProperty({ nullable: true }) assigneeName!: string | null;
  @ApiProperty() firstResponseDueAt!: string;
  @ApiProperty() resolveDueAt!: string;
  @ApiProperty({ nullable: true }) firstRespondedAt!: string | null;
  @ApiProperty({ nullable: true }) resolvedAt!: string | null;
  @ApiProperty({ nullable: true }) closedAt!: string | null;
  @ApiProperty() isBreached!: boolean;
  @ApiProperty() escalationLevel!: number;
  @ApiProperty({ nullable: true }) satisfactionScore!: number | null;
  @ApiProperty({ nullable: true }) satisfactionComment!: string | null;
  @ApiProperty({ nullable: true }) dissatisfactionReason!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    ticket: Ticket,
    names: TicketNames,
    now: Date
  ): TicketResponseDto {
    return {
      id: ticket.id,
      number: ticket.number,
      subject: ticket.subject,
      description: ticket.description,
      status: ticket.status,
      priority: ticket.priority,
      channel: ticket.channel,
      categoryId: ticket.categoryId,
      categoryName: names.categoryName,
      contactId: ticket.contactId,
      contactName: names.contactName,
      assigneeUserId: ticket.assigneeUserId,
      assigneeName: names.assigneeName,
      firstResponseDueAt: ticket.firstResponseDueAt.toISOString(),
      resolveDueAt: ticket.resolveDueAt.toISOString(),
      firstRespondedAt: ticket.firstRespondedAt?.toISOString() ?? null,
      resolvedAt: ticket.resolvedAt?.toISOString() ?? null,
      closedAt: ticket.closedAt?.toISOString() ?? null,
      isBreached: isSlaBreached(ticket, now),
      escalationLevel: ticket.escalationLevel,
      satisfactionScore: ticket.satisfactionScore,
      satisfactionComment: ticket.satisfactionComment,
      dissatisfactionReason: ticket.dissatisfactionReason,
      createdAt: ticket.createdAt.toISOString(),
    };
  }
}

export class TicketMessageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() body!: string;
  @ApiProperty() isInternal!: boolean;
  @ApiProperty({ nullable: true }) authorUserId!: string | null;
  @ApiProperty({ nullable: true }) authorName!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    message: TicketMessage,
    authorName: string | null
  ): TicketMessageResponseDto {
    return {
      id: message.id,
      body: message.body,
      isInternal: message.isInternal,
      authorUserId: message.authorUserId,
      authorName,
      createdAt: message.createdAt.toISOString(),
    };
  }
}

export class TicketDetailResponseDto extends TicketResponseDto {
  @ApiProperty({ type: [TicketMessageResponseDto] })
  messages!: TicketMessageResponseDto[];
}

export class TicketSummaryResponseDto {
  @ApiProperty() activeCount!: number;
  @ApiProperty() unassignedCount!: number;
  @ApiProperty() breachedCount!: number;
  @ApiProperty() resolvedLastMonthCount!: number;
  @ApiProperty({
    nullable: true,
    description: 'Resolved within SLA, last 30 days.',
  })
  onTimeRatePercent!: number | null;
  @ApiProperty({
    nullable: true,
    description: 'Average score 1-5, last 30 days.',
  })
  averageSatisfaction!: number | null;
}
