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

import { CUSTOM_FIELD_MAX_PER_ENTITY } from '../../domain/constant';
import { CustomFieldEntity } from '../../domain/enum';
import {
  CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN,
  CustomFieldDefinitionRepositoryPort,
} from '../../domain/interface';
import { CustomFieldService } from '../../use-case/service';

import { CONTACT_FIELD_SAMPLES } from './custom-field-setup.sample';

/** Contact fields of a ready-made setup; a field whose key exists is left as it is. */
@Injectable()
export class CustomFieldSetupContributor extends RegisteredSetupContributor {
  readonly kind = 'fields';
  readonly packageKey = PackageKey.CORE;
  readonly order = 10;

  constructor(
    registry: SetupRegistryService,
    private readonly fields: CustomFieldService,
    @Inject(CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN)
    private readonly definitions: CustomFieldDefinitionRepositoryPort
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    let added = 0;
    for (const sample of CONTACT_FIELD_SAMPLES[context.industry]) {
      const entity = CustomFieldEntity.CONTACT;
      if (await this.definitions.findByKey(entity, sample.key)) continue;
      if (
        (await this.definitions.countForEntity(entity)) >=
        CUSTOM_FIELD_MAX_PER_ENTITY
      ) {
        break;
      }
      await this.fields.create({
        entityType: entity,
        key: sample.key,
        type: sample.type,
        label: sample.label,
        options: sample.options,
        section: sample.section,
        helpText: sample.helpText,
      });
      added += 1;
    }
    return { counts: { fields: added }, samples: [] };
  }
}
