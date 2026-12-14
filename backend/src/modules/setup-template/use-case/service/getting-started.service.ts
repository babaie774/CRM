import { Inject, Injectable } from '@nestjs/common';

import { PERCENT, START_MIN_USERS } from '../../domain/constant';
import { StartStep } from '../../domain/enum';
import {
  START_COUNTS_REPOSITORY_TOKEN,
  StartCountsRepositoryPort,
} from '../../domain/interface';
import { StartChecklistResponseDto } from '../dto';

import { SetupTemplateService } from './setup-template.service';

/**
 * The getting-started checklist (15.15): ready-made setup, team, contacts,
 * SMS and a first invoice, appointment or visit, read from the data itself.
 */
@Injectable()
export class GettingStartedService {
  constructor(
    @Inject(START_COUNTS_REPOSITORY_TOKEN)
    private readonly counts: StartCountsRepositoryPort,
    private readonly setups: SetupTemplateService
  ) {}

  async checklist(): Promise<StartChecklistResponseDto> {
    const counts = await this.counts.counts(
      await this.setups.liveSampleContactIds()
    );
    const hasSetup = await this.setups.hasInstall();
    const steps = [
      { step: StartStep.SETUP, isDone: hasSetup, count: hasSetup ? 1 : 0 },
      {
        step: StartStep.USERS,
        isDone: counts.users >= START_MIN_USERS,
        count: counts.users,
      },
      {
        step: StartStep.CONTACTS,
        isDone: counts.contacts > 0,
        count: counts.contacts,
      },
      { step: StartStep.SMS, isDone: counts.sms > 0, count: counts.sms },
      {
        step: StartStep.FIRST_SALE,
        isDone: counts.sales > 0,
        count: counts.sales,
      },
    ];
    const done = steps.filter(step => step.isDone).length;
    return { steps, percent: Math.round((done * PERCENT) / steps.length) };
  }
}
