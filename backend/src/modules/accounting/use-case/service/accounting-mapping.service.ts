import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { ACCOUNTING_MESSAGES } from '../../domain/constant';
import { AccountingMappingKind } from '../../domain/enum';
import {
  ACCOUNTING_MAPPING_REPOSITORY_TOKEN,
  AccountingMappingRepositoryPort,
} from '../../domain/interface';
import { MappingLookup } from '../../domain/util';
import {
  AccountingMappingQueryRequestDto,
  AccountingMappingResponseDto,
  SaveAccountingMappingRequestDto,
} from '../dto';

/** Codes of CRM values in the accounting software (26.02). */
@Injectable()
export class AccountingMappingService {
  constructor(
    @Inject(ACCOUNTING_MAPPING_REPOSITORY_TOKEN)
    private readonly mappings: AccountingMappingRepositoryPort
  ) {}

  async findAll(
    query: AccountingMappingQueryRequestDto
  ): Promise<AccountingMappingResponseDto[]> {
    const rows = await this.mappings.findAll(query);
    return rows.map(row => AccountingMappingResponseDto.fromEntity(row));
  }

  async save(
    input: SaveAccountingMappingRequestDto
  ): Promise<AccountingMappingResponseDto> {
    const saved = await this.mappings.upsert({
      kind: input.kind,
      localKey: input.localKey.trim(),
      externalCode: input.externalCode.trim(),
      label: input.label?.trim() || null,
    });
    return AccountingMappingResponseDto.fromEntity(saved);
  }

  async remove(id: string): Promise<void> {
    if (!(await this.mappings.findById(id))) {
      throw AppException.notFound(ACCOUNTING_MESSAGES.MAPPING_NOT_FOUND);
    }
    await this.mappings.softDelete(id);
  }

  /** All codes of the tenant, as one lookup for building documents. */
  async lookup(): Promise<MappingLookup> {
    const rows = await this.mappings.findAll({});
    const codes = new Map(
      rows.map(row => [`${row.kind}:${row.localKey}`, row.externalCode])
    );
    return (kind, localKey) => codes.get(`${kind}:${localKey}`) ?? null;
  }

  /** Keeps a code the accounting software gave a new counterparty. */
  async remember(
    kind: AccountingMappingKind,
    localKey: string,
    externalCode: string,
    label: string | null
  ): Promise<void> {
    await this.mappings.upsert({ kind, localKey, externalCode, label });
  }
}
