import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { SearchHit } from '@modules/base/search/domain/interface';
import {
  RegisteredSearchProvider,
  SearchRegistryService,
} from '@modules/base/search/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { TicketView } from '../../domain/enum';
import {
  TICKET_REPOSITORY_TOKEN,
  TicketRepositoryPort,
} from '../../domain/interface';

/** Tickets in the global search: subject or number (15.05). */
@Injectable()
export class TicketSearchProvider extends RegisteredSearchProvider {
  readonly type = 'ticket';
  readonly packageKey = PackageKey.CORE;

  constructor(
    @Inject(TICKET_REPOSITORY_TOKEN)
    private readonly tickets: TicketRepositoryPort,
    private readonly context: RequestContextService,
    registry: SearchRegistryService
  ) {
    super(registry);
  }

  async search(term: string, limit: number): Promise<SearchHit[]> {
    const page = await this.tickets.findPage(
      {
        view: TicketView.ALL,
        now: new Date(),
        actorUserId: this.context.getUserId(),
        search: term,
      },
      { page: 1, limit }
    );
    return page.items.map(ticket => ({
      type: this.type,
      id: ticket.id,
      title: ticket.subject,
      subtitle: `#${ticket.number}`,
      link: `/tickets/${ticket.id}`,
    }));
  }
}
