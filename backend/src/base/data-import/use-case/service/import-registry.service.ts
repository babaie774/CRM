import { PackageKey } from '@modules/base/auth/domain/enum';

import { Injectable } from '@nestjs/common';

import { ImportTarget } from '../../domain/interface';

/** Modules register what a file can be imported into here (01.13, 16.07). */
@Injectable()
export class ImportRegistryService {
  private readonly targets: ImportTarget[] = [];

  register(target: ImportTarget): void {
    this.targets.push(target);
  }

  allowed(packages: PackageKey[]): ImportTarget[] {
    return this.targets
      .filter(target => packages.includes(target.packageKey))
      .sort((a, b) => a.order - b.order);
  }

  find(key: string, packages: PackageKey[]): ImportTarget | undefined {
    return this.allowed(packages).find(target => target.key === key);
  }
}
