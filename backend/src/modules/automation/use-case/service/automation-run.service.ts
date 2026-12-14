import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';

import { Inject, Injectable } from '@nestjs/common';

import { AUTOMATION_MESSAGES } from '../../domain/constant';
import { AutomationRun } from '../../domain/entity';
import { AutomationRunStatus, AutomationSkipReason } from '../../domain/enum';
import {
  AUTOMATION_RUN_REPOSITORY_TOKEN,
  AutomationRunRepositoryPort,
} from '../../domain/interface';
import {
  AutomationRunQueryRequestDto,
  AutomationRunResponseDto,
  AutomationSummaryResponseDto,
} from '../dto';

const RETRYABLE = [AutomationRunStatus.FAILED, AutomationRunStatus.SKIPPED];

/** Run history for managers: what ran, when, why and how it ended (10.09). */
@Injectable()
export class AutomationRunService {
  constructor(
    @Inject(AUTOMATION_RUN_REPOSITORY_TOKEN)
    private readonly runs: AutomationRunRepositoryPort
  ) {}

  async findPage(
    query: AutomationRunQueryRequestDto
  ): Promise<Page<AutomationRunResponseDto>> {
    const page = await this.runs.findPage(query, query.toPageRequest());
    return {
      ...page,
      items: page.items.map(run => AutomationRunResponseDto.fromEntity(run)),
    };
  }

  async findOne(id: string): Promise<AutomationRunResponseDto> {
    return AutomationRunResponseDto.fromEntity(await this.getById(id));
  }

  async summary(): Promise<AutomationSummaryResponseDto> {
    const counts = await this.runs.countByStatus();
    return {
      queued: counts[AutomationRunStatus.QUEUED] ?? 0,
      running: counts[AutomationRunStatus.RUNNING] ?? 0,
      succeeded: counts[AutomationRunStatus.SUCCEEDED] ?? 0,
      failed: counts[AutomationRunStatus.FAILED] ?? 0,
      skipped: counts[AutomationRunStatus.SKIPPED] ?? 0,
    };
  }

  /** A failed or skipped run goes back to the queue with fresh attempts. */
  async retry(id: string): Promise<AutomationRunResponseDto> {
    const run = await this.getById(id);
    if (!RETRYABLE.includes(run.status)) {
      throw AppException.badRequest(AUTOMATION_MESSAGES.WRONG_STATUS);
    }
    Object.assign(run, {
      status: AutomationRunStatus.QUEUED,
      skipReason: null,
      attempts: 0,
      error: null,
      runAfter: new Date(),
      startedAt: null,
      finishedAt: null,
    });
    return AutomationRunResponseDto.fromEntity(await this.runs.save(run));
  }

  async cancel(id: string): Promise<AutomationRunResponseDto> {
    const run = await this.getById(id);
    if (run.status !== AutomationRunStatus.QUEUED) {
      throw AppException.badRequest(AUTOMATION_MESSAGES.WRONG_STATUS);
    }
    run.status = AutomationRunStatus.SKIPPED;
    run.skipReason = AutomationSkipReason.CANCELLED;
    run.finishedAt = new Date();
    return AutomationRunResponseDto.fromEntity(await this.runs.save(run));
  }

  private async getById(id: string): Promise<AutomationRun> {
    const run = await this.runs.findById(id);
    if (!run) throw AppException.notFound(AUTOMATION_MESSAGES.RUN_NOT_FOUND);
    return run;
  }
}
