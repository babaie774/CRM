import { PackageKey } from '@modules/base/auth/domain/enum';

import { Injectable } from '@nestjs/common';

import { SearchHit, SearchProvider } from '../../domain/interface';

/**
 * Modules register their search providers here at startup, so the search
 * endpoint never imports a module (an add-on can join without the core
 * knowing it).
 */
@Injectable()
export class SearchRegistryService {
  private readonly providers: SearchProvider[] = [];

  register(provider: SearchProvider): void {
    this.providers.push(provider);
  }

  async search(
    term: string,
    limitPerType: number,
    packages: PackageKey[]
  ): Promise<SearchHit[]> {
    const allowed = this.providers.filter(provider =>
      packages.includes(provider.packageKey)
    );
    const groups = await Promise.all(
      allowed.map(provider => provider.search(term, limitPerType))
    );
    return groups.flat();
  }
}
