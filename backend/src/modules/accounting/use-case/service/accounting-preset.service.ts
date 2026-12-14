import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  ACCOUNTING_DEFAULT_KEY,
  ACCOUNTING_MESSAGES,
  PRESET_ACCOUNT_CODES,
  PRESET_MAPPING_LABELS,
} from '../../domain/constant';
import {
  AccountingLedgerKey,
  AccountingMappingKind,
  AccountingPreset,
} from '../../domain/enum';
import {
  ACCOUNTING_CONNECTION_REPOSITORY_TOKEN,
  ACCOUNTING_MAPPING_REPOSITORY_TOKEN,
  AccountingConnectionRepositoryPort,
  AccountingMappingRepositoryPort,
} from '../../domain/interface';
import { ApplyAccountingPresetResponseDto } from '../dto';

interface StartingCode {
  kind: AccountingMappingKind;
  localKey: string;
  code: string;
  label: string;
}

const STARTING_CODES: StartingCode[] = [
  {
    kind: AccountingMappingKind.REVENUE_ACCOUNT,
    localKey: ACCOUNTING_DEFAULT_KEY,
    code: PRESET_ACCOUNT_CODES.revenue,
    label: PRESET_MAPPING_LABELS.revenue,
  },
  ...Object.values(AccountingLedgerKey).map(key => ({
    kind: AccountingMappingKind.LEDGER_ACCOUNT,
    localKey: key,
    code: PRESET_ACCOUNT_CODES[key],
    label: PRESET_MAPPING_LABELS[key],
  })),
];

/**
 * Ready-made setup for Sepidar, Hamkaran or Mahak (26.11): picks the export
 * layout and saves starting account codes, keeping any code already mapped.
 */
@Injectable()
export class AccountingPresetService {
  constructor(
    @Inject(ACCOUNTING_CONNECTION_REPOSITORY_TOKEN)
    private readonly connections: AccountingConnectionRepositoryPort,
    @Inject(ACCOUNTING_MAPPING_REPOSITORY_TOKEN)
    private readonly mappings: AccountingMappingRepositoryPort
  ) {}

  async apply(
    preset: AccountingPreset
  ): Promise<ApplyAccountingPresetResponseDto> {
    if (!(await this.connections.find())) {
      throw AppException.badRequest(
        ACCOUNTING_MESSAGES.PRESET_NEEDS_CONNECTION
      );
    }
    await this.connections.save({ preset });
    const existing = new Set(
      (await this.mappings.findAll({})).map(
        row => `${row.kind}:${row.localKey}`
      )
    );
    let added = 0;
    for (const start of STARTING_CODES) {
      if (existing.has(`${start.kind}:${start.localKey}`)) continue;
      await this.mappings.upsert({
        kind: start.kind,
        localKey: start.localKey,
        externalCode: start.code,
        label: start.label,
      });
      added += 1;
    }
    return { preset, addedMappings: added };
  }
}
