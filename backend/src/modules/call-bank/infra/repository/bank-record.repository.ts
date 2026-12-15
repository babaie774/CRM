import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, MoreThan, Repository } from 'typeorm';

import { CallAttempt, CallBankDnc, CallBankRecord } from '../../domain/entity';
import { BankRecordStatus } from '../../domain/enum';
import {
  BankRecordRepositoryPort,
  ImportRow,
  ListStats,
  RecordFilter,
} from '../../domain/interface';

import {
  ACTIVATE_SQL,
  PICK_NEXT_SQL,
  RECHARGE_SQL,
  STATS_SQL,
} from './bank-record.sql';

const ALIAS = 'record';

interface StatsRow {
  status: BankRecordStatus;
  total: number;
  everCalled: number;
  notCalled: number;
}

@Injectable()
export class BankRecordRepository implements BankRecordRepositoryPort {
  private readonly records: TenantScopedRepository<CallBankRecord>;
  private readonly calls: TenantScopedRepository<CallAttempt>;
  private readonly blocked: TenantScopedRepository<CallBankDnc>;

  constructor(
    @InjectRepository(CallBankRecord) records: Repository<CallBankRecord>,
    @InjectRepository(CallAttempt) calls: Repository<CallAttempt>,
    @InjectRepository(CallBankDnc) blocked: Repository<CallBankDnc>,
    context: RequestContextService
  ) {
    this.records = new TenantScopedRepository(records, context);
    this.calls = new TenantScopedRepository(calls, context);
    this.blocked = new TenantScopedRepository(blocked, context);
  }

  async insertMany(
    listId: string,
    round: number,
    rows: ImportRow[]
  ): Promise<number> {
    if (!rows.length) return 0;
    const tenantId = this.records.tenantId();
    const result = await this.records.orm
      .createQueryBuilder()
      .insert()
      .into(CallBankRecord)
      .values(rows.map(row => ({ ...row, tenantId, listId, round })))
      .orIgnore()
      .returning('id')
      .execute();
    return (result.raw as unknown[]).length;
  }

  async activate(listId: string, count: number): Promise<number> {
    return this.count(ACTIVATE_SQL, [listId, count]);
  }

  async recharge(listId: string, round: number): Promise<number> {
    return this.count(RECHARGE_SQL, [listId, round]);
  }

  async pickNext(
    listId: string | null,
    userId: string,
    lockUntil: Date,
    now: Date
  ): Promise<CallBankRecord | null> {
    const [rows] = (await this.records.orm.query(PICK_NEXT_SQL, [
      this.records.tenantId(),
      userId,
      lockUntil,
      listId,
      now,
    ])) as [{ id: string }[], number];
    return rows[0] ? this.findById(rows[0].id) : null;
  }

  findLockedBy(userId: string, now: Date): Promise<CallBankRecord | null> {
    return this.records.orm.findOne({
      where: this.records.scopedWhere({
        lockedByUserId: userId,
        lockedUntil: MoreThan(now),
        status: BankRecordStatus.ACTIVE,
      }),
    });
  }

  async releaseLocksOf(userId: string): Promise<number> {
    const result = await this.records
      .scopedUpdate()
      .set({ lockedByUserId: null, lockedUntil: null })
      .andWhere('locked_by_user_id = :userId', { userId })
      .execute();
    return result.affected ?? 0;
  }

  findById(id: string): Promise<CallBankRecord | null> {
    return this.records.findById(id);
  }

  save(row: CallBankRecord): Promise<CallBankRecord> {
    return this.records.save(row);
  }

  async findPage(
    filter: RecordFilter,
    page: PageRequest
  ): Promise<Page<CallBankRecord>> {
    const query = this.records
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.listId = :listId`, { listId: filter.listId });
    if (filter.status) {
      query.andWhere(`${ALIAS}.status = :status`, { status: filter.status });
    }
    if (filter.search) {
      query.andWhere(
        `(${ALIAS}.phone LIKE :prefix OR ${ALIAS}.name ILIKE :text)`,
        { prefix: `${filter.search}%`, text: `%${filter.search}%` }
      );
    }
    const [items, total] = await query
      .orderBy(`${ALIAS}.createdAt`, 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  async stats(listId: string): Promise<ListStats> {
    const rows = (await this.records.orm.query(STATS_SQL, [
      this.records.tenantId(),
      listId,
    ])) as StatsRow[];
    const stats: ListStats = {
      pool: 0,
      active: 0,
      called: 0,
      closed: 0,
      sales: 0,
      dnc: 0,
      notCalled: 0,
      everCalled: 0,
      total: 0,
    };
    for (const row of rows) {
      stats[row.status] = row.total;
      stats.total += row.total;
      stats.everCalled += row.everCalled;
      stats.notCalled += row.notCalled;
    }
    return stats;
  }

  addAttempt(values: Partial<CallAttempt>): Promise<CallAttempt> {
    return this.calls.create(values);
  }

  attempts(recordId: string, limit: number): Promise<CallAttempt[]> {
    return this.calls.orm.find({
      where: this.calls.scopedWhere({ recordId }),
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findDncPhones(phones: string[]): Promise<Set<string>> {
    if (!phones.length) return new Set();
    const rows = await this.blocked.orm.find({
      select: { phone: true },
      where: this.blocked.scopedWhere({ phone: In(phones) }),
    });
    return new Set(rows.map(row => row.phone));
  }

  async addDnc(values: Partial<CallBankDnc>): Promise<void> {
    const existing = await this.blocked.orm.findOne({
      where: this.blocked.scopedWhere({
        phone: values.phone,
        deletedAt: IsNull(),
      }),
    });
    if (!existing) await this.blocked.create(values);
  }

  listDnc(limit: number): Promise<CallBankDnc[]> {
    return this.blocked.orm.find({
      where: this.blocked.scopedWhere(),
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  private async count(sql: string, params: unknown[]): Promise<number> {
    const rows = (await this.records.orm.query(sql, [
      this.records.tenantId(),
      ...params,
    ])) as { total: number }[];
    return rows[0]?.total ?? 0;
  }
}
