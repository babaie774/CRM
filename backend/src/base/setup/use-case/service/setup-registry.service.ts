import { PackageKey } from '@modules/base/auth/domain/enum';

import { Injectable } from '@nestjs/common';

import { SetupContributor } from '../../domain/interface';

/** Modules register their part of the ready-made setups here (11.13). */
@Injectable()
export class SetupRegistryService {
  private readonly contributors: SetupContributor[] = [];

  register(contributor: SetupContributor): void {
    this.contributors.push(contributor);
  }

  /** The contributors of the tenant's packages, in install order. */
  allowed(packages: PackageKey[]): SetupContributor[] {
    return this.contributors
      .filter(contributor => packages.includes(contributor.packageKey))
      .sort((a, b) => a.order - b.order);
  }

  find(kind: string): SetupContributor | undefined {
    return this.contributors.find(contributor => contributor.kind === kind);
  }
}
