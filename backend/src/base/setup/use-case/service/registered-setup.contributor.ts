import { PackageKey } from '@modules/base/auth/domain/enum';

import { OnModuleInit } from '@nestjs/common';

import {
  ALL_INDUSTRIES,
  IndustryKey,
  SetupContribution,
  SetupContributor,
  SetupInstallContext,
} from '../../domain/interface';

import { SetupRegistryService } from './setup-registry.service';

/** Base for a module's setup part: it registers itself at startup. */
export abstract class RegisteredSetupContributor
  implements SetupContributor, OnModuleInit
{
  abstract readonly kind: string;
  abstract readonly packageKey: PackageKey;
  abstract readonly order: number;
  readonly industries: readonly IndustryKey[] = ALL_INDUSTRIES;

  protected constructor(private readonly registry: SetupRegistryService) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  abstract install(context: SetupInstallContext): Promise<SetupContribution>;

  /** Most parts make no samples. */
  removeSamples(_ids: string[]): Promise<number> {
    return Promise.resolve(0);
  }
}
