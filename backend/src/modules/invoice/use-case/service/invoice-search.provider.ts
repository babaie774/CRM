import { PackageKey } from '@modules/base/auth/domain/enum';
import { todayDateOnly } from '@modules/base/core/domain/util';
import { SearchHit } from '@modules/base/search/domain/interface';
import {
  RegisteredSearchProvider,
  SearchRegistryService,
} from '@modules/base/search/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  INVOICE_REPOSITORY_TOKEN,
  InvoiceRepositoryPort,
} from '../../domain/interface';

/** Invoices and quotes in the global search, by number (15.05). */
@Injectable()
export class InvoiceSearchProvider extends RegisteredSearchProvider {
  readonly type = 'invoice';
  readonly packageKey = PackageKey.CORE;

  constructor(
    @Inject(INVOICE_REPOSITORY_TOKEN)
    private readonly invoices: InvoiceRepositoryPort,
    registry: SearchRegistryService
  ) {
    super(registry);
  }

  async search(term: string, limit: number): Promise<SearchHit[]> {
    const number = Number(term);
    if (!Number.isInteger(number) || number <= 0) {
      return [];
    }
    const page = await this.invoices.findPage(
      { number, today: todayDateOnly() },
      { page: 1, limit }
    );
    return page.items.map(invoice => ({
      type: this.type,
      id: invoice.id,
      title: `${invoice.kind} #${invoice.number}`,
      subtitle: invoice.status,
      link: `/invoices/${invoice.id}`,
    }));
  }
}
