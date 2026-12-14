import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AiInsight } from '../../domain/entity';
import { AiInsightKind, AiSubjectType } from '../../domain/enum';
import { AiInsightRepositoryPort, InsightSearch } from '../../domain/interface';

const ALIAS = 'i';

@Injectable()
export class AiInsightRepository implements AiInsightRepositoryPort {
  private readonly scoped: TenantScopedRepository<AiInsight>;

  constructor(
    @InjectRepository(AiInsight) orm: Repository<AiInsight>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  create(values: Partial<AiInsight>): Promise<AiInsight> {
    return this.scoped.create(values);
  }

  save(row: AiInsight): Promise<AiInsight> {
    return this.scoped.save(row);
  }

  findById(id: string): Promise<AiInsight | null> {
    return this.scoped.findById(id);
  }

  findForSubject(type: AiSubjectType, id: string): Promise<AiInsight[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere({ subjectType: type, subjectId: id }),
      order: { createdAt: 'DESC' },
    });
  }

  findLatest(
    kind: AiInsightKind,
    type: AiSubjectType,
    id: string
  ): Promise<AiInsight | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({
        kind,
        subjectType: type,
        subjectId: id,
      }),
      order: { createdAt: 'DESC' },
    });
  }

  async search(
    filter: InsightSearch,
    page: PageRequest
  ): Promise<Page<AiInsight>> {
    const query = this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.kind = :kind`, { kind: filter.kind });
    if (filter.createdByUserId) {
      query.andWhere(`${ALIAS}.createdByUserId = :user`, {
        user: filter.createdByUserId,
      });
    }
    if (filter.text) {
      query.andWhere(`${ALIAS}.searchText ILIKE :text`, {
        text: `%${filter.text}%`,
      });
    }
    const [items, total] = await query
      .orderBy(`${ALIAS}.createdAt`, 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }
}
