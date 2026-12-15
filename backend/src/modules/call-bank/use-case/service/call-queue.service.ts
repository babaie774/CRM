import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ATTEMPTS_LIMIT,
  CALL_BANK_MESSAGES as MSG,
  MS_IN_MINUTE,
} from '../../domain/constant';
import { CallBankRecord } from '../../domain/entity';
import { BankRecordStatus } from '../../domain/enum';
import {
  BANK_RECORD_REPOSITORY_TOKEN,
  BankRecordRepositoryPort,
} from '../../domain/interface';
import {
  BankRecordResponseDto,
  CallAttemptResponseDto,
  CallListResponseDto,
  DncResponseDto,
  RecordDetailResponseDto,
  RecordQueryRequestDto,
} from '../dto';

import { CallListService } from './call-list.service';

const DNC_LIMIT = 200;

/** The shared queue: one row per caller at a time, held for a short while (27.04, 27.05). */
@Injectable()
export class CallQueueService {
  constructor(
    @Inject(BANK_RECORD_REPOSITORY_TOKEN)
    private readonly records: BankRecordRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly lists: CallListService,
    private readonly context: RequestContextService
  ) {}

  userId(): string {
    return this.context.getUserId();
  }

  /** My held row, or the next free one; null when the queue is empty. */
  async next(listId?: string): Promise<RecordDetailResponseDto | null> {
    const now = new Date();
    const mine = await this.records.findLockedBy(this.userId(), now);
    if (mine) return this.detail(mine.id);
    if (listId) await this.lists.get(listId);
    const picked = await this.records.pickNext(
      listId ?? null,
      this.userId(),
      new Date(now.getTime() + MS_IN_MINUTE),
      now
    );
    if (!picked) return null;
    const list = await this.lists.get(picked.listId);
    picked.lockedUntil = new Date(
      now.getTime() + list.lockMinutes * MS_IN_MINUTE
    );
    await this.records.save(picked);
    return this.detail(picked.id);
  }

  async get(id: string): Promise<CallBankRecord> {
    const row = await this.records.findById(id);
    if (!row) throw AppException.notFound(MSG.RECORD_NOT_FOUND);
    return row;
  }

  async detail(id: string): Promise<RecordDetailResponseDto> {
    const row = await this.get(id);
    const [list, attempts] = await Promise.all([
      this.lists.get(row.listId),
      this.records.attempts(id, ATTEMPTS_LIMIT),
    ]);
    const userName = await this.names([
      row.lockedByUserId,
      ...attempts.map(item => item.userId),
    ]);
    return {
      record: BankRecordResponseDto.fromEntity(row, userName, new Date()),
      list: CallListResponseDto.fromEntity(list),
      attempts: attempts.map(item =>
        CallAttemptResponseDto.fromEntity(item, userName)
      ),
      isMine: this.isMine(row),
    };
  }

  async page(
    listId: string,
    query: RecordQueryRequestDto
  ): Promise<Page<BankRecordResponseDto>> {
    await this.lists.get(listId);
    const page = await this.records.findPage(
      { listId, status: query.status, search: query.search?.trim() },
      query.toPageRequest()
    );
    const userName = await this.names(
      page.items.map(row => row.lockedByUserId)
    );
    const now = new Date();
    return {
      ...page,
      items: page.items.map(row =>
        BankRecordResponseDto.fromEntity(row, userName, now)
      ),
    };
  }

  async release(id: string): Promise<void> {
    const row = await this.get(id);
    this.assertMine(row);
    row.lockedByUserId = null;
    row.lockedUntil = null;
    await this.records.save(row);
  }

  /** Managers open a closed row again for a new try (27.09). */
  async reopen(id: string): Promise<RecordDetailResponseDto> {
    const row = await this.get(id);
    if (row.status !== BankRecordStatus.CLOSED) {
      throw AppException.badRequest(MSG.REOPEN_INVALID);
    }
    row.status = BankRecordStatus.ACTIVE;
    row.nextCallAt = null;
    await this.records.save(row);
    return this.detail(id);
  }

  async dnc(): Promise<DncResponseDto[]> {
    const rows = await this.records.listDnc(DNC_LIMIT);
    return rows.map(row => DncResponseDto.fromEntity(row));
  }

  isMine(row: CallBankRecord): boolean {
    return (
      row.lockedByUserId === this.userId() &&
      Boolean(row.lockedUntil && row.lockedUntil > new Date())
    );
  }

  /** Mine, or held by nobody since my hold ran out. */
  assertMine(row: CallBankRecord): void {
    const isFree = !row.lockedUntil || row.lockedUntil <= new Date();
    if (row.lockedByUserId === this.userId() && (isFree || this.isMine(row))) {
      return;
    }
    if (!isFree) throw AppException.conflict(MSG.LOCKED_BY_OTHER);
    throw AppException.badRequest(MSG.NOT_LOCKED);
  }

  async names(
    ids: (string | null)[]
  ): Promise<(id: string | null) => string | null> {
    const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))];
    const map = await this.users.findNames(unique);
    return id => (id ? (map.get(id) ?? null) : null);
  }
}
