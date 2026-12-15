import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { KNOWLEDGE_BASE_MESSAGES as M } from '../../domain/constant';
import { KbArticle, KbCategory } from '../../domain/entity';
import {
  KB_ARTICLE_REPOSITORY_TOKEN,
  KbArticleRepositoryPort,
  KNOWLEDGE_BASE_STORE_PORT,
  KnowledgeBaseStorePort,
} from '../../domain/interface';
import {
  KbArticleListQueryRequestDto,
  SaveKbArticleRequestDto,
  SaveKbCategoryRequestDto,
} from '../dto';

/** Help articles for staff and, when published, for customers (20.09). */
@Injectable()
export class KnowledgeBaseService {
  constructor(
    @Inject(KNOWLEDGE_BASE_STORE_PORT)
    private readonly store: KnowledgeBaseStorePort,
    @Inject(KB_ARTICLE_REPOSITORY_TOKEN)
    private readonly articles: KbArticleRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  categories(): Promise<KbCategory[]> {
    return this.store
      .of(KbCategory)
      .findAll({}, { sortOrder: 'ASC', name: 'ASC' });
  }

  createCategory(input: SaveKbCategoryRequestDto): Promise<KbCategory> {
    return this.store.of(KbCategory).create(categoryValues(input));
  }

  async updateCategory(
    id: string,
    input: SaveKbCategoryRequestDto
  ): Promise<KbCategory> {
    const row = await this.findCategory(id);
    return this.store
      .of(KbCategory)
      .save(Object.assign(row, categoryValues(input)));
  }

  async removeCategory(id: string): Promise<void> {
    await this.findCategory(id);
    await this.store.of(KbCategory).softDelete(id);
  }

  search(
    query: KbArticleListQueryRequestDto,
    isPublishedOnly = false
  ): Promise<Page<KbArticle>> {
    return this.articles.search(
      {
        search: query.search,
        categoryId: query.categoryId,
        isPublishedOnly,
      },
      query
    );
  }

  async article(id: string, isPublishedOnly = false): Promise<KbArticle> {
    const row = await this.store.of(KbArticle).findById(id);
    if (!row || (isPublishedOnly && !row.isPublished)) {
      throw AppException.notFound(M.ARTICLE_NOT_FOUND);
    }
    if (isPublishedOnly) await this.articles.addView(id);
    return row;
  }

  async createArticle(input: SaveKbArticleRequestDto): Promise<KbArticle> {
    return this.store.of(KbArticle).create(await this.articleValues(input));
  }

  async updateArticle(
    id: string,
    input: SaveKbArticleRequestDto
  ): Promise<KbArticle> {
    const row = await this.article(id);
    return this.store
      .of(KbArticle)
      .save(Object.assign(row, await this.articleValues(input)));
  }

  async removeArticle(id: string): Promise<void> {
    await this.article(id);
    await this.store.of(KbArticle).softDelete(id);
  }

  private async findCategory(id: string): Promise<KbCategory> {
    const row = await this.store.of(KbCategory).findById(id);
    if (!row) throw AppException.notFound(M.CATEGORY_NOT_FOUND);
    return row;
  }

  private async articleValues(
    input: SaveKbArticleRequestDto
  ): Promise<Partial<KbArticle>> {
    if (input.categoryId) await this.findCategory(input.categoryId);
    return {
      title: input.title.trim(),
      body: input.body.trim(),
      categoryId: input.categoryId ?? null,
      tags: Array.from(
        new Set(input.tags.map(tag => tag.trim()).filter(Boolean))
      ),
      isPublished: input.isPublished,
      updatedByUserId: this.context.getUserId(),
    };
  }
}

const categoryValues = (input: SaveKbCategoryRequestDto) => ({
  name: input.name.trim(),
  sortOrder: input.sortOrder ?? 0,
});
