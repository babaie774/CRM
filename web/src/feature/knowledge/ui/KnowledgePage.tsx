'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { KNOWLEDGE_TEXT as TEXT } from '../constants/knowledge-text';
import { useKnowledgeBase } from '../hooks/useKnowledge';

import { ArticleForm } from './ArticleForm';
import { ArticleList } from './ArticleList';
import { ArticleSearch } from './ArticleSearch';
import { CategoryPanel } from './CategoryPanel';

const PAGE_SIZE = 20;

/** Answers to repeated questions, searchable by staff (20.09). */
export function KnowledgePage() {
  const state = useKnowledgeBase();
  const [isCreating, setIsCreating] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          state.canEdit ? (
            <Button onClick={() => setIsCreating(true)}>
              {TEXT.NEW_ARTICLE}
            </Button>
          ) : null
        }
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex flex-col gap-3">
          <ArticleSearch
            search={state.filter.search}
            categoryId={state.filter.categoryId}
            categories={state.categories}
            onSearch={state.setSearch}
            onCategory={state.setCategory}
          />
          {state.isLoading ? <LoadingRows /> : null}
          {state.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
          {!state.isLoading && state.articles.length === 0 ? (
            <EmptyState text={TEXT.EMPTY} />
          ) : null}
          {state.articles.length > 0 ? (
            <ArticleList
              articles={state.articles}
              categories={state.categories}
              showStatus
              renderTitle={article => (
                <Link
                  href={`/knowledge/${article.id}`}
                  className="font-bold text-accent underline-offset-4 hover:underline"
                >
                  {article.title}
                </Link>
              )}
            />
          ) : null}
          <Pagination
            page={state.filter.page}
            limit={PAGE_SIZE}
            total={state.total}
            onChange={state.setPage}
          />
        </div>
        {state.canEdit ? <CategoryPanel state={state} /> : null}
      </div>
      <Modal
        title={TEXT.NEW_ARTICLE}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        {isCreating ? (
          <ArticleForm
            article={null}
            categories={state.categories}
            save={state.saveArticle}
            onDone={() => setIsCreating(false)}
          />
        ) : null}
      </Modal>
    </div>
  );
}
