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

import { Inject, Injectable } from '@nestjs/common';

import { ObjectType } from '../../domain/entity';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import { ObjectTypeService } from '../../use-case/service';

import { COURSE_TYPE_SAMPLE } from './object-type-setup.sample';

/** Courses as a record type with teacher, level and sessions for the school setup (23.05). */
@Injectable()
export class ObjectTypeSetupContributor extends RegisteredSetupContributor {
  readonly kind = 'recordTypes';
  readonly packageKey = PackageKey.CORE;
  readonly order = 70;
  override readonly industries = [IndustryKey.SCHOOL];

  constructor(
    registry: SetupRegistryService,
    private readonly types: ObjectTypeService,
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    if (context.industry !== IndustryKey.SCHOOL) {
      return { counts: {}, samples: [] };
    }
    if (
      await this.store.of(ObjectType).findOne({ key: COURSE_TYPE_SAMPLE.key })
    ) {
      return { counts: { recordTypes: 0 }, samples: [] };
    }
    await this.types.create(COURSE_TYPE_SAMPLE);
    return { counts: { recordTypes: 1 }, samples: [] };
  }
}
