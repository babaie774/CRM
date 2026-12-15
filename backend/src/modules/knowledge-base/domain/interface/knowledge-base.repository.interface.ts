import {
  Page,
  PageRequest,
  TenantStorePort,
} from '@modules/base/repository/domain/interface';

import { KbArticle } from '../entity';

export type KnowledgeBaseStorePort = TenantStorePort;
export const KNOWLEDGE_BASE_STORE_PORT = Symbol('KNOWLEDGE_BASE_STORE_PORT');

export interface ArticleFilter {
  search?: string;
  categoryId?: string;
  isPublishedOnly: boolean;
}

/** Article search of the request tenant (20.09). */
export interface KbArticleRepositoryPort {
  search(filter: ArticleFilter, page: PageRequest): Promise<Page<KbArticle>>;
  addView(id: string): Promise<void>;
}
export const KB_ARTICLE_REPOSITORY_TOKEN = Symbol(
  'KB_ARTICLE_REPOSITORY_TOKEN'
);
