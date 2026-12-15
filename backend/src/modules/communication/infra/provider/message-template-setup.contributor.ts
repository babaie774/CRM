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

import { MessageChannel } from '../../domain/enum';
import {
  MESSAGE_TEMPLATE_REPOSITORY_TOKEN,
  MessageTemplateRepositoryPort,
} from '../../domain/interface';

import { TEMPLATE_SAMPLES } from './message-template-setup.sample';

/** Message templates of a ready-made setup; a template whose name exists is left alone. */
@Injectable()
export class MessageTemplateSetupContributor extends RegisteredSetupContributor {
  readonly kind = 'templates';
  readonly packageKey = PackageKey.CORE;
  readonly order = 20;

  constructor(
    registry: SetupRegistryService,
    @Inject(MESSAGE_TEMPLATE_REPOSITORY_TOKEN)
    private readonly templates: MessageTemplateRepositoryPort
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    let added = 0;
    for (const sample of TEMPLATE_SAMPLES[context.industry]) {
      if (await this.templates.findByName(sample.name)) continue;
      await this.templates.create({
        name: sample.name,
        channel: MessageChannel.SMS,
        subject: null,
        body: sample.body,
        isActive: true,
      });
      added += 1;
    }
    return { counts: { templates: added }, samples: [] };
  }
}
