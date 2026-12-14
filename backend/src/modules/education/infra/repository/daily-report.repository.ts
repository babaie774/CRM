import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DailyReport } from '../../domain/entity';
import {
  DailyReportRepositoryPort,
  ReportFilter,
  StudentDayFacts,
} from '../../domain/interface';
import { addDays } from '../../domain/util';

import { upsertRow } from './row-upsert.util';

const LIST_CAP = 400;

@Injectable()
export class DailyReportRepository implements DailyReportRepositoryPort {
  private readonly scoped: TenantScopedRepository<DailyReport>;

  constructor(
    @InjectRepository(DailyReport) orm: Repository<DailyReport>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  private query(filter: ReportFilter) {
    const query = this.scoped.scopedQuery('r');
    if (filter.contactId) {
      query.andWhere('r.contact_id = :contactId', {
        contactId: filter.contactId,
      });
    }
    if (filter.contactIds) {
      query.andWhere('r.contact_id IN (:...ids)', { ids: filter.contactIds });
    }
    if (filter.from) {
      query.andWhere('r.report_date >= :from', { from: filter.from });
    }
    if (filter.to) query.andWhere('r.report_date <= :to', { to: filter.to });
    if (filter.hasNoFeedback) query.andWhere('r.feedback IS NULL');
    return query.orderBy('r.reportDate', 'DESC');
  }

  async findPage(
    filter: ReportFilter,
    page: PageRequest
  ): Promise<Page<DailyReport>> {
    if (filter.contactIds?.length === 0) {
      return { items: [], total: 0, page: page.page, limit: page.limit };
    }
    const [items, total] = await this.query(filter)
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  findById(id: string): Promise<DailyReport | null> {
    return this.scoped.findById(id);
  }

  findByDay(contactId: string, day: string): Promise<DailyReport | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ contactId, reportDate: day }),
    });
  }

  list(filter: ReportFilter): Promise<DailyReport[]> {
    if (filter.contactIds?.length === 0) return Promise.resolve([]);
    return this.query(filter).take(LIST_CAP).getMany();
  }

  save(values: Partial<DailyReport>): Promise<DailyReport> {
    return upsertRow(this.scoped, values);
  }

  async dayFacts(
    contactIds: string[],
    today: string,
    windowDays: number
  ): Promise<StudentDayFacts[]> {
    if (contactIds.length === 0) return [];
    const windowStart = addDays(today, 1 - windowDays);
    const lastStart = addDays(windowStart, -windowDays);
    const rows = await this.scoped
      .scopedQuery('r')
      .select('r.contact_id', 'contactId')
      .addSelect('MAX(r.report_date)::text', 'lastReportDate')
      .addSelect(
        'COALESCE(SUM(r.study_minutes) FILTER (WHERE r.report_date >= :windowStart), 0)',
        'minutesThisWindow'
      )
      .addSelect(
        'COALESCE(SUM(r.study_minutes) FILTER (WHERE r.report_date >= :lastStart AND r.report_date < :windowStart), 0)',
        'minutesLastWindow'
      )
      .andWhere('r.contact_id IN (:...ids)', { ids: contactIds })
      .setParameters({ windowStart, lastStart })
      .groupBy('r.contact_id')
      .getRawMany<{
        contactId: string;
        lastReportDate: string | null;
        minutesThisWindow: string;
        minutesLastWindow: string;
      }>();
    return rows.map(row => ({
      contactId: row.contactId,
      lastReportDate: row.lastReportDate,
      minutesThisWindow: Number(row.minutesThisWindow),
      minutesLastWindow: Number(row.minutesLastWindow),
    }));
  }
}
