'use client';

import { useState } from 'react';

import {
  useDeleteKbArticleMutation,
  useDeleteKbCategoryMutation,
  useKbArticleQuery,
  useKbArticlesQuery,
  useKbCategoriesQuery,
  usePortalKbArticleQuery,
  usePortalKbArticlesQuery,
  usePortalKbCategoriesQuery,
  useSaveKbArticleMutation,
  useSaveKbCategoryMutation,
  type KbArticleFilter,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

function useArticleFilter() {
  const [filter, setFilter] = useState<KbArticleFilter>({
    search: '',
    categoryId: null,
    page: 1,
  });
  return {
    filter,
    setSearch: (search: string) => setFilter({ ...filter, search, page: 1 }),
    setCategory: (categoryId: string | null) =>
      setFilter({ ...filter, categoryId, page: 1 }),
    setPage: (page: number) => setFilter({ ...filter, page }),
  };
}

/** Staff list: everyone reads, managers write (20.09). */
export function useKnowledgeBase() {
  const session = useSession();
  const filter = useArticleFilter();
  const categories = useKbCategoriesQuery();
  const articles = useKbArticlesQuery(filter.filter);
  return {
    ...filter,
    canEdit: session.isManager,
    categories: categories.data ?? [],
    articles: articles.data?.items ?? [],
    total: articles.data?.total ?? 0,
    isLoading: articles.isPending,
    hasError: articles.isError || categories.isError,
    saveArticle: mutationState(useSaveKbArticleMutation()),
    deleteArticle: mutationState(useDeleteKbArticleMutation()),
    saveCategory: mutationState(useSaveKbCategoryMutation()),
    deleteCategory: mutationState(useDeleteKbCategoryMutation()),
  };
}

export type KnowledgeBaseState = ReturnType<typeof useKnowledgeBase>;

export function useKnowledgeArticle(id: string) {
  const session = useSession();
  const article = useKbArticleQuery(id);
  const categories = useKbCategoriesQuery();
  return {
    canEdit: session.isManager,
    article: article.data ?? null,
    categories: categories.data ?? [],
    isLoading: article.isPending,
    hasError: article.isError,
    saveArticle: mutationState(useSaveKbArticleMutation()),
    deleteArticle: mutationState(useDeleteKbArticleMutation()),
  };
}

/** The customer portal: published articles only. */
export function usePortalHelp() {
  const filter = useArticleFilter();
  const [openId, setOpenId] = useState<string | null>(null);
  const categories = usePortalKbCategoriesQuery();
  const articles = usePortalKbArticlesQuery(filter.filter);
  const article = usePortalKbArticleQuery(openId);
  return {
    ...filter,
    categories: categories.data ?? [],
    articles: articles.data?.items ?? [],
    total: articles.data?.total ?? 0,
    isLoading: articles.isPending,
    hasError: articles.isError,
    openId,
    open: setOpenId,
    article: article.data ?? null,
    isArticleLoading: Boolean(openId) && article.isPending,
  };
}

export type { KbArticle, KbArticleSummary, KbCategory } from '@/api';
