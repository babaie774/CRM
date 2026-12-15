import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SurveyRequest } from '../../domain/entity';
import {
  SurveyReportRepositoryPort,
  SurveyScoreCount,
} from '../../domain/interface';

interface RawScoreCount {
  trigger: SurveyScoreCount['trigger'];
  score: string | number;
  count: string | number;
}

/** Satisfaction report of the caller's organization (20.11). */
@Injectable()
export class SurveyReportRepository implements SurveyReportRepositoryPort {
  private readonly scoped: TenantScopedRepository<SurveyRequest>;

  constructor(
    @InjectRepository(SurveyRequest) orm: Repository<SurveyRequest>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  async countScores(from: Date): Promise<SurveyScoreCount[]> {
    const rows = await this.scoped
      .scopedQuery('s')
      .select('s.trigger', 'trigger')
      .addSelect('s.score', 'score')
      .addSelect('count(*)', 'count')
      .andWhere('s.score IS NOT NULL AND s.sentAt >= :from', { from })
      .groupBy('s.trigger')
      .addGroupBy('s.score')
      .getRawMany<RawScoreCount>();
    return rows.map(row => ({
      trigger: row.trigger,
      score: Number(row.score),
      count: Number(row.count),
    }));
  }

  countSent(from: Date): Promise<number> {
    return this.scoped
      .scopedQuery('s')
      .andWhere('s.sentAt >= :from', { from })
      .getCount();
  }

  async findAnswered(page: PageRequest): Promise<Page<SurveyRequest>> {
    const [items, total] = await this.scoped
      .scopedQuery('s')
      .andWhere('s.answeredAt IS NOT NULL')
      .orderBy('s.answeredAt', 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }
}
