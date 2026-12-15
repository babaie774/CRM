'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { KNOWLEDGE_TEXT as TEXT } from '../constants/knowledge-text';
import { usePortalHelp } from '../hooks/useKnowledge';

import { ArticleList } from './ArticleList';
import { ArticleSearch } from './ArticleSearch';

const PAGE_SIZE = 20;
const linkClass =
  'text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Customers search the published answers (20.09). */
export function PortalHelpPage() {
  const help = usePortalHelp();
  if (help.openId) {
    return (
      <article className="flex flex-col gap-3">
        <Button
          variant="ghost"
          className="self-start"
          onClick={() => help.open(null)}
        >
          {TEXT.PORTAL_BACK}
        </Button>
        {help.isArticleLoading ? <LoadingRows /> : null}
        {help.article ? (
          <>
            <h1 className="text-lg font-bold">{help.article.title}</h1>
            <div className="rounded-lg border border-line bg-surface p-4 text-sm leading-7 whitespace-pre-line">
              {help.article.body}
            </div>
          </>
        ) : null}
      </article>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-bold">{TEXT.PORTAL_TITLE}</h1>
        <Link href="/portal" className={linkClass}>
          {TEXT.PORTAL_HOME}
        </Link>
      </div>
      <ArticleSearch
        search={help.filter.search}
        categoryId={help.filter.categoryId}
        categories={help.categories}
        onSearch={help.setSearch}
        onCategory={help.setCategory}
      />
      {help.isLoading ? <LoadingRows /> : null}
      {help.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!help.isLoading && help.articles.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      {help.articles.length > 0 ? (
        <ArticleList
          articles={help.articles}
          categories={help.categories}
          showStatus={false}
          renderTitle={article => (
            <button
              type="button"
              className={`${linkClass} min-h-6 font-bold`}
              onClick={() => help.open(article.id)}
            >
              {article.title}
            </button>
          )}
        />
      ) : null}
      <Pagination
        page={help.filter.page}
        limit={PAGE_SIZE}
        total={help.total}
        onChange={help.setPage}
      />
    </div>
  );
}
