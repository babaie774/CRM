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

import { CallListService } from '../../use-case/service';

import { CALL_LIST_SAMPLE } from './call-list-setup.sample';

/** A ready call list with fields and the default result codes, for the call center setup. */
@Injectable()
export class CallListSetupContributor extends RegisteredSetupContributor {
  readonly kind = 'callLists';
  readonly packageKey = PackageKey.MARKETING;
  readonly order = 80;
  override readonly industries = [IndustryKey.CALL_CENTER];

  constructor(
    registry: SetupRegistryService,
    private readonly lists: CallListService
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    if (context.industry !== IndustryKey.CALL_CENTER) {
      return { counts: {}, samples: [] };
    }
    const existing = await this.lists.list(true);
    if (existing.some(list => list.name === CALL_LIST_SAMPLE.name)) {
      return { counts: { callLists: 0 }, samples: [] };
    }
    await this.lists.save({
      ...CALL_LIST_SAMPLE,
      fields: [...CALL_LIST_SAMPLE.fields],
    });
    return { counts: { callLists: 1 }, samples: [] };
  }
}
