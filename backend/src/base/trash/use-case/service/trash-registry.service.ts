import { PackageKey } from '@modules/base/auth/domain/enum';

import { Injectable } from '@nestjs/common';

import {
  TrashParentLink,
  TrashProvider,
  TrashPurgeGuard,
} from '../../domain/interface';

/** Modules register their deleted-record providers and purge guards here. */
@Injectable()
export class TrashRegistryService {
  private readonly providers: TrashProvider[] = [];
  private readonly guards: TrashPurgeGuard[] = [];

  register(provider: TrashProvider): void {
    this.providers.push(provider);
  }

  registerGuard(guard: TrashPurgeGuard): void {
    this.guards.push(guard);
  }

  allowed(packages: PackageKey[]): TrashProvider[] {
    return this.providers.filter(provider =>
      packages.includes(provider.packageKey)
    );
  }

  find(type: string, packages: PackageKey[]): TrashProvider | undefined {
    return this.allowed(packages).find(provider => provider.type === type);
  }

  all(): TrashProvider[] {
    return [...this.providers];
  }

  /** Carries a parent's bin or restore to every type that hangs off it. */
  async followParent(link: TrashParentLink): Promise<void> {
    for (const provider of this.providers) await provider.followParent(link);
  }

  /** Ids that no guard keeps. */
  async purgeable(type: string, ids: string[]): Promise<string[]> {
    const kept = new Set<string>();
    for (const guard of this.guards.filter(item => item.type === type)) {
      (await guard.keptIds(ids)).forEach(id => kept.add(id));
    }
    return ids.filter(id => !kept.has(id));
  }
}
