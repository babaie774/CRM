import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  TASK_CREATION_PORT,
  TaskCreationPort,
} from '@modules/task/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  AI_MESSAGES as M,
  MS_IN_DAY,
  TASK_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { AiInsightKind, AiReviewStatus } from '../../domain/enum';
import {
  AI_CONTEXT_READER_TOKEN,
  AiContextReaderPort,
  NextStep,
} from '../../domain/interface';
import { TaskMadeResponseDto } from '../dto';

import { AiInsightService } from './ai-insight.service';

const REVIEWED = [AiReviewStatus.ACCEPTED, AiReviewStatus.EDITED];

/** A person turns an accepted next step into a real task (14.03, 14.09). */
@Injectable()
export class AiFollowUpService {
  constructor(
    @Inject(AI_CONTEXT_READER_TOKEN)
    private readonly reader: AiContextReaderPort,
    @Inject(TASK_CREATION_PORT) private readonly tasks: TaskCreationPort,
    private readonly insights: AiInsightService
  ) {}

  async makeTask(id: string): Promise<TaskMadeResponseDto> {
    const row = await this.insights.get(id);
    if (row.kind !== AiInsightKind.CALL_SUMMARY || !row.subjectId) {
      throw AppException.badRequest(M.NO_NEXT_STEP);
    }
    if (!REVIEWED.includes(row.status)) {
      throw AppException.badRequest(M.NOT_ACCEPTED);
    }
    if (row.taskId) throw AppException.conflict(M.TASK_EXISTS);
    const step = (row.editedOutput ?? row.output).nextStep as NextStep | null;
    if (!step?.text) throw AppException.badRequest(M.NO_NEXT_STEP);
    const call = await this.reader.call(row.subjectId);
    const taskId = await this.tasks.createForSystem({
      title: `${M.TASK_TITLE}: ${step.text}`.slice(0, TASK_TITLE_MAX_LENGTH),
      description: step.text,
      dueAt: new Date(Date.now() + step.inDays * MS_IN_DAY),
      assigneeUserId: call?.userId ?? this.insights.userId(),
      contactId: call?.contactId ?? null,
      relatedType: 'call',
      relatedId: row.subjectId,
    });
    if (!taskId) throw AppException.badRequest(M.NO_NEXT_STEP);
    row.taskId = taskId;
    await this.insights.save(row);
    return { taskId };
  }
}
