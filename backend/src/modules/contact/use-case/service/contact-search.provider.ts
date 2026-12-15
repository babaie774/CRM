import { PackageKey } from '@modules/base/auth/domain/enum';
import { SearchHit } from '@modules/base/search/domain/interface';
import {
  RegisteredSearchProvider,
  SearchRegistryService,
} from '@modules/base/search/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  CONTACT_REPOSITORY_TOKEN,
  ContactRepositoryPort,
} from '../../domain/interface';

/** Contacts in the global search: name, phone or email (15.05). */
@Injectable()
export class ContactSearchProvider extends RegisteredSearchProvider {
  readonly type = 'contact';
  readonly packageKey = PackageKey.CORE;

  constructor(
    @Inject(CONTACT_REPOSITORY_TOKEN)
    private readonly contacts: ContactRepositoryPort,
    registry: SearchRegistryService
  ) {
    super(registry);
  }

  async search(term: string, limit: number): Promise<SearchHit[]> {
    const page = await this.contacts.findPage(
      { search: term },
      { page: 1, limit }
    );
    return page.items.map(contact => ({
      type: this.type,
      id: contact.id,
      title: contact.name,
      subtitle: contact.primaryPhone,
      link: `/contacts/${contact.id}`,
    }));
  }
}
