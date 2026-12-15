import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Appointment } from '../../domain/entity';

/** Deleted appointments (12.12). */
@Injectable()
export class AppointmentTrashProvider extends EntityTrashProvider<Appointment> {
  readonly type = 'appointment';
  readonly packageKey = PackageKey.CORE;
  protected readonly parents = {
    contact: (contactId: string) => ({ contactId }),
  };

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Appointment) orm: Repository<Appointment>,
    context: RequestContextService
  ) {
    super(registry, orm, context);
  }

  protected toItem(row: Appointment): {
    title: string;
    subtitle: string | null;
  } {
    return { title: row.title, subtitle: row.startsAt.toISOString() };
  }
}
