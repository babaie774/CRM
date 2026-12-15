'use client';

import type { ReactNode } from 'react';

import { Chip } from '@/shared/components/base/Chip';
import { formatDate, formatNumber } from '@/shared/utils/format';

import { KNOWLEDGE_TEXT as TEXT } from '../constants/knowledge-text';
import type { KbArticleSummary, KbCategory } from '../hooks/useKnowledge';

/** Article cards; the caller decides what opening one means. */
export function ArticleList({
  articles,
  categories,
  showStatus,
  renderTitle,
}: {
  articles: KbArticleSummary[];
  categories: KbCategory[];
  showStatus: boolean;
  renderTitle: (article: KbArticleSummary) => ReactNode;
}) {
  const categoryName = (id: string | null) =>
    categories.find(category => category.id === id)?.name ?? TEXT.NO_CATEGORY;
  return (
    <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
      {articles.map(article => (
        <li key={article.id} className="flex flex-col gap-1 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {renderTitle(article)}
            {showStatus ? (
              <Chip
                label={
                  article.isPublished ? TEXT.PUBLISHED_CHIP : TEXT.DRAFT_CHIP
                }
                tone={article.isPublished ? 'good' : 'neutral'}
              />
            ) : null}
          </div>
          <p className="text-sm text-muted">{article.excerpt}</p>
          <p className="text-xs text-muted">
            {[
              categoryName(article.categoryId),
              TEXT.UPDATED(formatDate(article.updatedAt)),
              TEXT.VIEWS(formatNumber(article.viewCount)),
              ...article.tags,
            ].join(' · ')}
          </p>
        </li>
      ))}
    </ul>
  );
}
