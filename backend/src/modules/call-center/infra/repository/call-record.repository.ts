import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CallRecord } from '../../domain/entity';
import { CallStatus } from '../../domain/enum';
import {
  CallListFilter,
  CallRecordRepositoryPort,
  CallStatsRow,
} from '../../domain/interface';

const ALIAS = 'call';
const BUSY = [CallStatus.DIALING, CallStatus.RINGING, CallStatus.ANSWERED];
const LIVE = [CallStatus.RINGING, CallStatus.ANSWERED];
const DONE = [CallStatus.ENDED, CallStatus.MISSED];

interface StatsRaw {
  user_id: string | null;
  total: string;
  inbound: string;
  outbound: string;
  answered: string;
  missed: string;
  avg_wait: string | null;
  avg_talk: string | null;
  talk: string | null;
}

const toNumber = (value: string | null): number | null =>
  value === null ? null : Math.round(Number(value));

@Injectable()
export class CallRecordRepository implements CallRecordRepositoryPort {
  private readonly scoped: TenantScopedRepository<CallRecord>;

  constructor(
    @InjectRepository(CallRecord) orm: Repository<CallRecord>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  async findPage(
    filter: CallListFilter,
    page: PageRequest
  ): Promise<Page<CallRecord>> {
    const query = this.scoped.scopedQuery(ALIAS);
    const equals: [keyof CallListFilter, string][] = [
      ['direction', 'direction'],
      ['status', 'status'],
      ['outcome', 'outcome'],
      ['contactId', 'contact_id'],
      ['userId', 'user_id'],
    ];
    for (const [key, column] of equals) {
      if (filter[key]) {
        query.andWhere(`${ALIAS}.${column} = :${key}`, { [key]: filter[key] });
      }
    }
    if (filter.needsResult) {
      query
        .andWhere(`${ALIAS}.status IN (:...done)`, { done: DONE })
        .andWhere(`${ALIAS}.result_at IS NULL`);
    }
    const [items, total] = await query
      .orderBy(`${ALIAS}.started_at`, 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  findById(id: string): Promise<CallRecord | null> {
    return this.scoped.findById(id);
  }

  findByExternalId(externalId: string): Promise<CallRecord | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ externalId }),
    });
  }

  create(values: Partial<CallRecord>): Promise<CallRecord> {
    return this.scoped.create(values);
  }

  save(row: CallRecord): Promise<CallRecord> {
    return this.scoped.save(row);
  }

  findBusy(
    customerNumber: string,
    since: Date,
    exceptUserId: string
  ): Promise<CallRecord | null> {
    return this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.customer_number = :customerNumber`, {
        customerNumber,
      })
      .andWhere(`${ALIAS}.status IN (:...busy)`, { busy: BUSY })
      .andWhere(`${ALIAS}.started_at >= :since`, { since })
      .andWhere(`${ALIAS}.user_id IS DISTINCT FROM :exceptUserId`, {
        exceptUserId,
      })
      .orderBy(`${ALIAS}.started_at`, 'DESC')
      .getOne();
  }

  findLive(userId: string, since: Date): Promise<CallRecord[]> {
    return this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.user_id = :userId`, { userId })
      .andWhere(`${ALIAS}.status IN (:...live)`, { live: LIVE })
      .andWhere(`${ALIAS}.started_at >= :since`, { since })
      .orderBy(`${ALIAS}.started_at`, 'DESC')
      .getMany();
  }

  async stats(from: Date, to: Date): Promise<CallStatsRow[]> {
    const rows = await this.scoped
      .scopedQuery(ALIAS)
      .select(`${ALIAS}.user_id`, 'user_id')
      .addSelect('COUNT(*)', 'total')
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.direction = 'inbound')`,
        'inbound'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.direction = 'outbound')`,
        'outbound'
      )
      .addSelect(`COUNT(${ALIAS}.answered_at)`, 'answered')
      .addSelect(`COUNT(*) FILTER (WHERE ${ALIAS}.status = 'missed')`, 'missed')
      .addSelect(`AVG(${ALIAS}.wait_seconds)`, 'avg_wait')
      .addSelect(`AVG(${ALIAS}.talk_seconds)`, 'avg_talk')
      .addSelect(`SUM(${ALIAS}.talk_seconds)`, 'talk')
      .andWhere(`${ALIAS}.started_at >= :from AND ${ALIAS}.started_at < :to`, {
        from,
        to,
      })
      .groupBy(`${ALIAS}.user_id`)
      .orderBy('total', 'DESC')
      .getRawMany<StatsRaw>();
    return rows.map(row => ({
      userId: row.user_id,
      total: Number(row.total),
      inbound: Number(row.inbound),
      outbound: Number(row.outbound),
      answered: Number(row.answered),
      missed: Number(row.missed),
      avgWaitSeconds: toNumber(row.avg_wait),
      avgTalkSeconds: toNumber(row.avg_talk),
      talkSeconds: toNumber(row.talk) ?? 0,
    }));
  }

  async purgeRecordings(before: Date, limit: number): Promise<number> {
    const ids = await this.scoped
      .scopedQuery(ALIAS)
      .select(`${ALIAS}.id`, 'id')
      .andWhere(`${ALIAS}.recording_url IS NOT NULL`)
      .andWhere(`${ALIAS}.started_at < :before`, { before })
      .limit(limit)
      .getRawMany<{ id: string }>();
    if (!ids.length) return 0;
    await this.scoped
      .scopedUpdate()
      .set({ recordingUrl: null, recordingPurgedAt: new Date() })
      .andWhere('id IN (:...ids)', { ids: ids.map(row => row.id) })
      .execute();
    return ids.length;
  }
}
