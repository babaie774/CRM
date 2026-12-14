import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  SetupContribution,
  SetupInstallContext,
} from '@modules/base/setup/domain/interface';
import {
  RegisteredSetupContributor,
  SetupRegistryService,
} from '@modules/base/setup/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { FormFieldMode } from '../../domain/enum';
import {
  LEAD_FORM_REPOSITORY_TOKEN,
  LeadFormRepositoryPort,
} from '../../domain/interface';
import { LeadFormService } from '../../use-case/service';

import { FORM_SAMPLES } from './lead-form-setup.sample';

/** The website form of a ready-made setup, made once by name (11.10). */
@Injectable()
export class LeadFormSetupContributor extends RegisteredSetupContributor {
  readonly kind = 'forms';
  readonly packageKey = PackageKey.MARKETING;
  readonly order = 50;

  constructor(
    registry: SetupRegistryService,
    private readonly forms: LeadFormService,
    @Inject(LEAD_FORM_REPOSITORY_TOKEN)
    private readonly repository: LeadFormRepositoryPort
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    const sample = FORM_SAMPLES[context.industry];
    const existing = await this.repository.findAll();
    if (existing.some(form => form.name === sample.name)) {
      return { counts: { forms: 0 }, samples: [] };
    }
    await this.forms.create({
      ...sample,
      fields: {
        email: FormFieldMode.HIDDEN,
        city: FormFieldMode.OPTIONAL,
        need: FormFieldMode.OPTIONAL,
      },
      isActive: true,
    });
    return { counts: { forms: 1 }, samples: [] };
  }
}
