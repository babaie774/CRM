import { PackageKey } from '@modules/base/auth/domain/enum';

import { OnModuleInit } from '@nestjs/common';

import {
  TrashItem,
  TrashParentLink,
  TrashProvider,
} from '../../domain/interface';

import { TrashRegistryService } from './trash-registry.service';

/** Base for a module's recycle-bin provider: it registers itself at startup. */
export abstract class RegisteredTrashProvider
  implements TrashProvider, OnModuleInit
{
  abstract readonly type: string;
  abstract readonly packageKey: PackageKey;

  protected constructor(private readonly registry: TrashRegistryService) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  abstract list(
    page: number,
    limit: number
  ): Promise<{ items: TrashItem[]; total: number }>;
  abstract restore(id: string): Promise<boolean>;
  abstract findPurgeable(before: Date, limit: number): Promise<string[]>;
  abstract purge(ids: string[]): Promise<void>;
  abstract followParent(link: TrashParentLink): Promise<void>;
}
