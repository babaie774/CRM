import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  IndustryKey,
  SetupContribution,
  SetupInstallContext,
} from '@modules/base/setup/domain/interface';
import {
  RegisteredSetupContributor,
  SetupRegistryService,
} from '@modules/base/setup/use-case/service';

import { Injectable } from '@nestjs/common';

import { ClinicSetupService } from '../../use-case/service';

import { CLINIC_SERVICE_SAMPLES } from './clinic-setup.sample';

/** Services with consent texts and follow-up days for the beauty clinic setup (23.01). */
@Injectable()
export class ClinicSetupContributor extends RegisteredSetupContributor {
  readonly kind = 'clinicServices';
  readonly packageKey = PackageKey.CLINIC;
  readonly order = 60;
  override readonly industries = [IndustryKey.CLINIC];

  constructor(
    registry: SetupRegistryService,
    private readonly setup: ClinicSetupService
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    if (context.industry !== IndustryKey.CLINIC) {
      return { counts: {}, samples: [] };
    }
    const names = new Set(
      (await this.setup.services(false)).map(service => service.name)
    );
    let added = 0;
    for (const sample of CLINIC_SERVICE_SAMPLES) {
      if (names.has(sample.name)) continue;
      await this.setup.saveService({ ...sample, isActive: true });
      added += 1;
    }
    return { counts: { clinicServices: added }, samples: [] };
  }
}
