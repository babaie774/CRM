import { PackageKey } from '@modules/base/auth/domain/enum';

import { OnModuleInit } from '@nestjs/common';

import {
  ImportField,
  ImportOptions,
  ImportRow,
  ImportSkipReason,
  ImportTarget,
} from '../../domain/interface';

import { ImportRegistryService } from './import-registry.service';

/** Base for a module's import target: it registers itself at startup. */
export abstract class RegisteredImportTarget
  implements ImportTarget, OnModuleInit
{
  abstract readonly key: string;
  abstract readonly packageKey: PackageKey;
  abstract readonly order: number;
  abstract readonly fields: ImportField[];

  protected constructor(private readonly registry: ImportRegistryService) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  abstract importRow(
    row: ImportRow,
    options: ImportOptions
  ): Promise<ImportSkipReason | null>;
}
