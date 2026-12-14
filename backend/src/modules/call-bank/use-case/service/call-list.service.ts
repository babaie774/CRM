import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { CALL_BANK_MESSAGES as MSG } from '../../domain/constant';
import { CallList } from '../../domain/entity';
import {
  BANK_RECORD_REPOSITORY_TOKEN,
  BankRecordRepositoryPort,
  CALL_LIST_REPOSITORY_TOKEN,
  CallListRepositoryPort,
  ImportResult,
  ImportRow,
  OutcomeCode,
} from '../../domain/interface';
import { defaultCodes, toImportRow } from '../../domain/util';
import {
  CallListResponseDto,
  ImportRequestDto,
  ListStatsResponseDto,
  OutcomeCodeRequestDto,
  SaveCallListRequestDto,
} from '../dto';

const hasDuplicates = (keys: string[]): boolean =>
  new Set(keys).size !== keys.length;

const toCode = (code: OutcomeCodeRequestDto): OutcomeCode => ({
  key: code.key,
  label: code.label.trim(),
  isClosing: code.isClosing,
  isToSales: code.isToSales,
  isDoNotContact: code.isDoNotContact,
  retryInHours: code.retryInHours ?? null,
  taskInDays: code.taskInDays ?? null,
});

/** Lists, their path, import and batches, for managers (27.01–27.03, 27.08, 27.09, 27.12). */
@Injectable()
export class CallListService {
  constructor(
    @Inject(CALL_LIST_REPOSITORY_TOKEN)
    private readonly lists: CallListRepositoryPort,
    @Inject(BANK_RECORD_REPOSITORY_TOKEN)
    private readonly records: BankRecordRepositoryPort
  ) {}

  async list(isArchivedToo: boolean): Promise<CallListResponseDto[]> {
    const rows = await this.lists.findAll(isArchivedToo);
    return rows.map(row => CallListResponseDto.fromEntity(row));
  }

  async get(id: string): Promise<CallList> {
    const row = await this.lists.findById(id);
    if (!row) throw AppException.notFound(MSG.LIST_NOT_FOUND);
    return row;
  }

  async getOne(id: string): Promise<CallListResponseDto> {
    return CallListResponseDto.fromEntity(await this.get(id));
  }

  async save(
    body: SaveCallListRequestDto,
    id?: string
  ): Promise<CallListResponseDto> {
    if (hasDuplicates(body.fields.map(field => field.key))) {
      throw AppException.badRequest(MSG.FIELDS_DUPLICATE);
    }
    if (body.codes && hasDuplicates(body.codes.map(code => code.key))) {
      throw AppException.badRequest(MSG.CODES_DUPLICATE);
    }
    const values: Partial<CallList> = {
      name: body.name.trim(),
      kind: body.kind,
      fields: body.fields.map(field => ({
        key: field.key,
        label: field.label.trim(),
        isRequired: field.isRequired,
      })),
      lockMinutes: body.lockMinutes,
      isAssignToCaller: body.isAssignToCaller,
      isArchived: body.isArchived ?? false,
    };
    if (body.codes) values.codes = body.codes.map(toCode);
    if (!id) {
      const created = await this.lists.create({
        ...values,
        codes: values.codes ?? defaultCodes(body.kind),
      });
      return CallListResponseDto.fromEntity(created);
    }
    const row = await this.get(id);
    Object.assign(row, values);
    return CallListResponseDto.fromEntity(await this.lists.save(row));
  }

  /** Mapped rows of a file; duplicates, bad phones and blocked phones are counted, not added. */
  async import(id: string, body: ImportRequestDto): Promise<ImportResult> {
    const list = await this.activeList(id);
    const cleaned = body.rows.map(row => toImportRow(row, list.fields));
    const valid = cleaned.filter((row): row is ImportRow => row !== null);
    const unique = [...new Map(valid.map(row => [row.phone, row])).values()];
    const blocked = await this.records.findDncPhones(
      unique.map(row => row.phone)
    );
    const allowed = unique.filter(row => !blocked.has(row.phone));
    const inserted = await this.records.insertMany(
      list.id,
      list.round,
      allowed
    );
    return {
      inserted,
      duplicates: valid.length - blocked.size - inserted,
      invalid: cleaned.length - valid.length,
      blocked: blocked.size,
    };
  }

  async activate(id: string, count: number): Promise<number> {
    const list = await this.activeList(id);
    return this.records.activate(list.id, count);
  }

  /** A new round: rows already called come back; closed rows stay closed (27.09). */
  async recharge(id: string): Promise<number> {
    const list = await this.activeList(id);
    list.round += 1;
    await this.lists.save(list);
    return this.records.recharge(list.id, list.round);
  }

  async stats(id: string): Promise<ListStatsResponseDto> {
    await this.get(id);
    return this.records.stats(id);
  }

  private async activeList(id: string): Promise<CallList> {
    const list = await this.get(id);
    if (list.isArchived) throw AppException.badRequest(MSG.LIST_ARCHIVED);
    return list;
  }
}
