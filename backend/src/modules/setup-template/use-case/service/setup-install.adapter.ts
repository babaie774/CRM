import { IndustryKey } from '@modules/base/setup/domain/interface';

import { Injectable } from '@nestjs/common';

import { SetupInstallPort } from '../port';

import { GettingStartedService } from './getting-started.service';
import { SetupTemplateService } from './setup-template.service';

@Injectable()
export class SetupInstallAdapter implements SetupInstallPort {
  constructor(
    private readonly setups: SetupTemplateService,
    private readonly start: GettingStartedService
  ) {}

  async install(
    industry: IndustryKey,
    shouldAddSamples: boolean
  ): Promise<void> {
    await this.setups.install(industry, shouldAddSamples);
  }

  async startPercent(): Promise<number> {
    return (await this.start.checklist()).percent;
  }
}
