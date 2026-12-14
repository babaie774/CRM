import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';
import {
  TASK_CREATION_PORT,
  TaskCreationPort,
} from '@modules/task/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { CALL_BANK_MESSAGES as MSG } from '../../domain/constant';
import {
  BANK_RECORD_REPOSITORY_TOKEN,
  BankRecordRepositoryPort,
} from '../../domain/interface';
import { HandoverRequestDto, HandoverResponseDto } from '../dto';

/** When someone leaves or is away: their leads, open tasks and held rows move on; history stays (27.11). */
@Injectable()
export class HandoverService {
  constructor(
    @Inject(BANK_RECORD_REPOSITORY_TOKEN)
    private readonly records: BankRecordRepositoryPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(TASK_CREATION_PORT) private readonly tasks: TaskCreationPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  async handover(body: HandoverRequestDto): Promise<HandoverResponseDto> {
    const toUserId = body.toUserId ?? null;
    if (toUserId === body.fromUserId) {
      throw AppException.badRequest(MSG.HANDOVER_SAME);
    }
    if (toUserId && !(await this.users.isActiveMember(toUserId))) {
      throw AppException.badRequest(MSG.USER_INVALID);
    }
    const leads = await this.leads.transferOpen(
      body.fromUserId,
      toUserId,
      MSG.HANDOVER_NOTE
    );
    const tasks = toUserId
      ? await this.tasks.reassignOpen(body.fromUserId, toUserId)
      : 0;
    const locks = await this.records.releaseLocksOf(body.fromUserId);
    return { leads, tasks, locks };
  }
}
