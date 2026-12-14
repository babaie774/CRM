import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { SearchRegistryService } from '@modules/base/search/use-case/service';

import { Injectable } from '@nestjs/common';

import { toSearchTerm } from '../../domain/util';
import { SearchHitResponseDto, SearchQueryRequestDto } from '../dto';

/** One box that finds contacts, tickets, invoices and deals (15.05). */
@Injectable()
export class SearchService {
  constructor(
    private readonly registry: SearchRegistryService,
    private readonly context: RequestContextService
  ) {}

  search(query: SearchQueryRequestDto): Promise<SearchHitResponseDto[]> {
    return this.registry.search(
      toSearchTerm(query.q),
      query.limit,
      this.context.getActor().packages
    );
  }
}
