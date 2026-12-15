import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import { EXAMPLE_TASK_TITLE } from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import {
  TASK_RELATED_TYPE_MAX_LENGTH,
  TASK_TEXT_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { Task } from '../../domain/entity';
import {
  TaskPriority,
  TaskRecurrence,
  TaskStatus,
  TaskView,
} from '../../domain/enum';

export class SaveTaskRequestDto {
  @ApiProperty({ example: EXAMPLE_TASK_TITLE })
  @IsString()
  @MaxLength(TASK_TITLE_MAX_LENGTH)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TASK_TEXT_MAX_LENGTH)
  description?: string;

  @ApiProperty({ example: '2026-12-20T10:00:00.000Z' })
  @IsDateString()
  dueAt!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsDateString()
  remindAt?: string | null;

  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({
    description:
      'Defaults to the caller. Assigning to someone else notifies them (07.07).',
  })
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  contactId?: string | null;

  @ApiPropertyOptional({ example: 'deal' })
  @IsOptional()
  @IsString()
  @MaxLength(TASK_RELATED_TYPE_MAX_LENGTH)
  relatedType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  relatedId?: string;

  @ApiPropertyOptional({ enum: TaskRecurrence })
  @IsOptional()
  @IsEnum(TaskRecurrence)
  recurrence?: TaskRecurrence;
}

export class CompleteTaskRequestDto {
  @ApiPropertyOptional({ description: 'What happened (07.11).' })
  @IsOptional()
  @IsString()
  @MaxLength(TASK_TEXT_MAX_LENGTH)
  resultNote?: string;
}

export class TaskListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: TaskView, default: TaskView.OPEN })
  @IsOptional()
  @IsEnum(TaskView)
  view: TaskView = TaskView.OPEN;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TASK_RELATED_TYPE_MAX_LENGTH)
  relatedType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  relatedId?: string;

  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TASK_TITLE_MAX_LENGTH)
  search?: string;
}

export class TaskCalendarQueryRequestDto {
  @ApiProperty({ example: '2026-12-01' })
  @IsDateString()
  from!: string;

  @ApiProperty({ example: '2027-01-01' })
  @IsDateString()
  to!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string;
}

export class TaskSummaryQueryRequestDto {
  @ApiPropertyOptional({
    description: 'Leave empty for the whole visible scope.',
  })
  @IsOptional()
  @IsUUID()
  assigneeUserId?: string;
}

export class TaskResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty() dueAt!: string;
  @ApiProperty({ nullable: true }) remindAt!: string | null;
  @ApiProperty({ enum: TaskPriority }) priority!: TaskPriority;
  @ApiProperty({ enum: TaskStatus }) status!: TaskStatus;
  @ApiProperty() isOverdue!: boolean;
  @ApiProperty() assigneeUserId!: string;
  @ApiProperty({ nullable: true }) assigneeName!: string | null;
  @ApiProperty() createdByUserId!: string;
  @ApiProperty({ nullable: true }) contactId!: string | null;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) relatedType!: string | null;
  @ApiProperty({ nullable: true }) relatedId!: string | null;
  @ApiProperty({ enum: TaskRecurrence }) recurrence!: TaskRecurrence;
  @ApiProperty({ nullable: true }) completedAt!: string | null;
  @ApiProperty({ nullable: true }) resultNote!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    task: Task,
    names: { assigneeName: string | null; contactName: string | null },
    now: Date
  ): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      dueAt: task.dueAt.toISOString(),
      remindAt: task.remindAt?.toISOString() ?? null,
      priority: task.priority,
      status: task.status,
      isOverdue: task.status === TaskStatus.OPEN && task.dueAt < now,
      assigneeUserId: task.assigneeUserId,
      assigneeName: names.assigneeName,
      createdByUserId: task.createdByUserId,
      contactId: task.contactId,
      contactName: names.contactName,
      relatedType: task.relatedType,
      relatedId: task.relatedId,
      recurrence: task.recurrence,
      completedAt: task.completedAt?.toISOString() ?? null,
      resultNote: task.resultNote,
      createdAt: task.createdAt.toISOString(),
    };
  }
}

export class TaskSummaryResponseDto {
  @ApiProperty() todayCount!: number;
  @ApiProperty() overdueCount!: number;
  @ApiProperty() openCount!: number;
  @ApiProperty() doneThisWeekCount!: number;
  @ApiProperty() doneLastMonthCount!: number;
  @ApiProperty() doneOnTimeLastMonthCount!: number;
  @ApiProperty({
    description:
      'Percent of tasks done by the due time in the last 30 days (07.13); null when none.',
    nullable: true,
  })
  onTimeRatePercent!: number | null;
}
