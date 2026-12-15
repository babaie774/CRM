import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';

import { Contact } from '../../domain/entity';
import { ContactCommandService } from '../../use-case/service';

/**
 * Deleted contacts (12.12). A contact merged into another is gone for good:
 * the bin leaves it out and never brings it back.
 */
@Injectable()
export class ContactTrashProvider extends EntityTrashProvider<Contact> {
  readonly type = 'contact';
  readonly packageKey = PackageKey.CORE;
  protected readonly listWhere = { mergedIntoId: IsNull() };

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Contact) orm: Repository<Contact>,
    context: RequestContextService,
    private readonly commands: ContactCommandService
  ) {
    super(registry, orm, context);
  }

  /** Through the command service, so the contact's records come back too. */
  async restore(id: string): Promise<boolean> {
    const contact = await this.scoped.findWithDeleted(id);
    if (!contact?.deletedAt || contact.mergedIntoId) return false;
    await this.commands.restore(id);
    return true;
  }

  protected toItem(row: Contact): { title: string; subtitle: string | null } {
    return { title: row.name, subtitle: row.primaryPhone };
  }
}
