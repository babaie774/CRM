import { IndustryKey } from '@modules/base/setup/domain/interface';

import { Injectable } from '@nestjs/common';

import { SetupInstallPort } from '../port';

import { SetupTemplateService } from './setup-template.service';

@Injectable()
export class SetupInstallAdapter implements SetupInstallPort {
  constructor(private readonly setups: SetupTemplateService) {}

  async install(
    industry: IndustryKey,
    shouldAddSamples: boolean
  ): Promise<void> {
    await this.setups.install(industry, shouldAddSamples);
  }
}
