import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { KbArticle } from '../../domain/entity';
import { ArticleFilter, KbArticleRepositoryPort } from '../../domain/interface';

const LIKE_SPECIAL = /[\\%_]/g;

@Injectable()
export class KbArticleRepository implements KbArticleRepositoryPort {
  private readonly scoped: TenantScopedRepository<KbArticle>;

  constructor(
    @InjectRepository(KbArticle) private readonly orm: Repository<KbArticle>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  async search(
    filter: ArticleFilter,
    page: PageRequest
  ): Promise<Page<KbArticle>> {
    const query = this.scoped.scopedQuery('article');
    if (filter.isPublishedOnly) query.andWhere('article.isPublished = true');
    if (filter.categoryId) {
      query.andWhere('article.categoryId = :categoryId', {
        categoryId: filter.categoryId,
      });
    }
    const search = filter.search?.trim();
    if (search) {
      query.andWhere(
        '(article.title ILIKE :search OR article.body ILIKE :search OR :tag = ANY(article.tags))',
        {
          search: `%${search.replace(LIKE_SPECIAL, char => `\\${char}`)}%`,
          tag: search,
        }
      );
    }
    const [items, total] = await query
      .orderBy('article.updatedAt', 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  async addView(id: string): Promise<void> {
    await this.orm
      .createQueryBuilder()
      .update(KbArticle)
      .set({
        viewCount: () => 'view_count + 1',
        updatedAt: () => 'updated_at',
      })
      .where('id = :id AND tenant_id = :tenantId', {
        id,
        tenantId: this.scoped.tenantId(),
      })
      .execute();
  }
}
