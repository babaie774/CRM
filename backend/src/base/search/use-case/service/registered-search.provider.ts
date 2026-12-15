import { PackageKey } from '@modules/base/auth/domain/enum';

import { OnModuleInit } from '@nestjs/common';

import { SearchHit, SearchProvider } from '../../domain/interface';

import { SearchRegistryService } from './search-registry.service';

/** Base for a module's search provider: it registers itself at startup. */
export abstract class RegisteredSearchProvider
  implements SearchProvider, OnModuleInit
{
  abstract readonly type: string;
  abstract readonly packageKey: PackageKey;

  protected constructor(private readonly registry: SearchRegistryService) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  abstract search(term: string, limit: number): Promise<SearchHit[]>;
}
