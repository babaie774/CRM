import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Help articles for staff and, when published, for customers (20.09). */
export interface KbCategory {
  id: string;
  name: string;
  sortOrder: number;
}

export interface KbArticleSummary {
  id: string;
  title: string;
  excerpt: string;
  categoryId: string | null;
  tags: string[];
  isPublished: boolean;
  viewCount: number;
  updatedAt: string;
}

export interface KbArticle extends KbArticleSummary {
  body: string;
}

export interface KbArticleInput {
  title: string;
  body: string;
  categoryId: string | null;
  tags: string[];
  isPublished: boolean;
}

export interface KbArticleFilter {
  search: string;
  categoryId: string | null;
  page: number;
}

export const KNOWLEDGE_AREA = 'knowledge';

const filterQuery = (filter: KbArticleFilter) => ({
  search: filter.search.trim() || undefined,
  categoryId: filter.categoryId ?? undefined,
  page: filter.page,
  limit: 20,
});

export const useKbCategoriesQuery = () =>
  useTenantQuery([KNOWLEDGE_AREA, 'categories'], () =>
    apiGet<KbCategory[]>('/knowledge/categories')
  );

export const useKbArticlesQuery = (filter: KbArticleFilter) =>
  useTenantQuery([KNOWLEDGE_AREA, 'articles', filter], () =>
    apiPage<KbArticleSummary>('/knowledge/articles', filterQuery(filter))
  );

export const useKbArticleQuery = (id: string | null) =>
  useTenantQuery(
    [KNOWLEDGE_AREA, 'article', id ?? ''],
    () => apiGet<KbArticle>(`/knowledge/articles/${id}`),
    { isEnabled: Boolean(id) }
  );

const useKnowledgeMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [KNOWLEDGE_AREA]),
  });
};

export const useSaveKbCategoryMutation = () =>
  useKnowledgeMutation(
    (input: { id: string | null; name: string; sortOrder: number }) =>
      input.id
        ? apiSend<KbCategory>('PUT', `/knowledge/categories/${input.id}`, {
            name: input.name,
            sortOrder: input.sortOrder,
          })
        : apiSend<KbCategory>('POST', '/knowledge/categories', {
            name: input.name,
            sortOrder: input.sortOrder,
          })
  );

export const useDeleteKbCategoryMutation = () =>
  useKnowledgeMutation((id: string) =>
    apiSend<null>('DELETE', `/knowledge/categories/${id}`)
  );

export const useSaveKbArticleMutation = () =>
  useKnowledgeMutation((input: { id: string | null; body: KbArticleInput }) =>
    input.id
      ? apiSend<KbArticle>('PUT', `/knowledge/articles/${input.id}`, input.body)
      : apiSend<KbArticle>('POST', '/knowledge/articles', input.body)
  );

export const useDeleteKbArticleMutation = () =>
  useKnowledgeMutation((id: string) =>
    apiSend<null>('DELETE', `/knowledge/articles/${id}`)
  );

/* The customer portal reads published articles only. */
const PORTAL_KB_KEY = ['portal', 'knowledge'];

export const usePortalKbCategoriesQuery = () =>
  useQuery({
    queryKey: [...PORTAL_KB_KEY, 'categories'],
    queryFn: () => apiGet<KbCategory[]>('/portal/knowledge/categories'),
    retry: false,
  });

export const usePortalKbArticlesQuery = (filter: KbArticleFilter) =>
  useQuery({
    queryKey: [...PORTAL_KB_KEY, 'articles', filter],
    queryFn: () =>
      apiPage<KbArticleSummary>(
        '/portal/knowledge/articles',
        filterQuery(filter)
      ),
    retry: false,
  });

export const usePortalKbArticleQuery = (id: string | null) =>
  useQuery({
    queryKey: [...PORTAL_KB_KEY, 'article', id ?? ''],
    queryFn: () => apiGet<KbArticle>(`/portal/knowledge/articles/${id}`),
    retry: false,
    enabled: Boolean(id),
  });
