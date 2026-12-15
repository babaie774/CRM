import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  SetupContribution,
  SetupInstallContext,
  SetupSampleRef,
} from '@modules/base/setup/domain/interface';
import {
  RegisteredSetupContributor,
  SetupRegistryService,
} from '@modules/base/setup/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { ContactType, LifecycleStage } from '../../domain/enum';
import {
  CONTACT_REPOSITORY_TOKEN,
  ContactRepositoryPort,
} from '../../domain/interface';

import { CONTACT_SAMPLES, SAMPLE_TAG } from './contact-setup.sample';

const KIND = 'contacts';

/**
 * Sample contacts of a ready-made setup (11.13): later parts (deals,
 * classes) hang their samples on them; all go with one click.
 */
@Injectable()
export class ContactSetupContributor extends RegisteredSetupContributor {
  readonly kind = KIND;
  readonly packageKey = PackageKey.CORE;
  readonly order = 30;

  constructor(
    registry: SetupRegistryService,
    @Inject(CONTACT_REPOSITORY_TOKEN)
    private readonly contacts: ContactRepositoryPort,
    private readonly context: RequestContextService
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    if (!context.withSamples) return { counts: {}, samples: [] };
    const samples: SetupSampleRef[] = [];
    for (const sample of CONTACT_SAMPLES[context.industry]) {
      const [existing] = await this.contacts.findDuplicates(
        [sample.phone],
        [],
        null,
        1
      );
      if (existing) continue;
      const contact = await this.contacts.create({
        type: ContactType.PERSON,
        name: sample.name,
        phones: [sample.phone],
        emails: [],
        primaryPhone: sample.phone,
        city: sample.city,
        source: sample.source,
        tags: [SAMPLE_TAG],
        lifecycleStage: LifecycleStage.LEAD,
        ownerUserId: this.context.getUserId(),
      });
      samples.push({ kind: KIND, id: contact.id });
      context.sampleContactIds.push(contact.id);
    }
    return { counts: { sampleContacts: samples.length }, samples };
  }

  async removeSamples(ids: string[]): Promise<number> {
    const live = await this.contacts.findByIds(ids);
    await this.contacts.softDeleteMany(live.map(contact => contact.id));
    return live.length;
  }
}
