import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  IndustryKey,
  SetupContribution,
  SetupInstallContext,
  SetupSampleRef,
} from '@modules/base/setup/domain/interface';
import {
  RegisteredSetupContributor,
  SetupRegistryService,
} from '@modules/base/setup/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { GroupSession } from '../../domain/entity';
import {
  SD_STORE_PORT,
  ServiceDeliveryStorePort,
} from '../../domain/interface';
import { GroupSessionService } from '../../use-case/service';

import { CLASS_SAMPLES } from './group-session-setup.sample';

const KIND = 'classes';
const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;
/** Tehran is UTC+3:30 all year. */
const TEHRAN_OFFSET_MINUTES = 210;
const MINUTES_PER_HOUR = 60;

/** Sample classes with the sample students booked, for the school setup (23.05). */
@Injectable()
export class GroupSessionSetupContributor extends RegisteredSetupContributor {
  readonly kind = KIND;
  readonly packageKey = PackageKey.CORE;
  readonly order = 75;
  override readonly industries = [IndustryKey.SCHOOL];

  constructor(
    registry: SetupRegistryService,
    private readonly sessions: GroupSessionService,
    @Inject(SD_STORE_PORT) private readonly store: ServiceDeliveryStorePort
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    if (context.industry !== IndustryKey.SCHOOL || !context.withSamples) {
      return { counts: {}, samples: [] };
    }
    const samples: SetupSampleRef[] = [];
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    for (const sample of CLASS_SAMPLES) {
      const start = new Date(
        today.getTime() +
          sample.inDays * MS_PER_DAY +
          (sample.hour * MINUTES_PER_HOUR - TEHRAN_OFFSET_MINUTES) *
            MS_PER_MINUTE
      );
      const end = new Date(start.getTime() + sample.minutes * MS_PER_MINUTE);
      const session = await this.sessions.save(null, {
        title: sample.title,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        capacity: sample.capacity,
        place: sample.place,
      });
      for (const contactId of context.sampleContactIds) {
        await this.sessions.addAttendee(session.id, { contactId });
      }
      samples.push({ kind: KIND, id: session.id });
    }
    return { counts: { sampleClasses: samples.length }, samples };
  }

  async removeSamples(ids: string[]): Promise<number> {
    const table = this.store.of(GroupSession);
    let removed = 0;
    for (const id of ids) {
      if (!(await table.findById(id))) continue;
      await table.softDelete(id);
      removed += 1;
    }
    return removed;
  }
}
