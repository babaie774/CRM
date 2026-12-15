import { PackageKey } from '@modules/base/auth/domain/enum';
import { SearchHit } from '@modules/base/search/domain/interface';
import {
  RegisteredSearchProvider,
  SearchRegistryService,
} from '@modules/base/search/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  DEAL_REPOSITORY_TOKEN,
  DealRepositoryPort,
} from '../../domain/interface';

/** Deals in the global search, by title; marketing add-on only (15.05). */
@Injectable()
export class DealSearchProvider extends RegisteredSearchProvider {
  readonly type = 'deal';
  readonly packageKey = PackageKey.MARKETING;

  constructor(
    @Inject(DEAL_REPOSITORY_TOKEN)
    private readonly deals: DealRepositoryPort,
    registry: SearchRegistryService
  ) {
    super(registry);
  }

  async search(term: string, limit: number): Promise<SearchHit[]> {
    const page = await this.deals.findPage(
      { search: term },
      { page: 1, limit }
    );
    return page.items.map(deal => ({
      type: this.type,
      id: deal.id,
      title: deal.title,
      subtitle: deal.status,
      link: `/pipeline?deal=${deal.id}`,
    }));
  }
}
