'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import { KNOWLEDGE_TEXT as TEXT } from '../constants/knowledge-text';
import { useKnowledgeArticle } from '../hooks/useKnowledge';

import { ArticleForm } from './ArticleForm';

const KNOWLEDGE_PATH = '/knowledge';

export function ArticlePage({ id }: { id: string }) {
  const page = useKnowledgeArticle(id);
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const article = page.article;

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !article) return <ErrorNote text={TEXT.NOT_FOUND} />;

  return (
    <article className="flex flex-col gap-4">
      <PageHeader
        title={article.title}
        actions={
          <>
            <Link
              href={KNOWLEDGE_PATH}
              className="text-sm text-accent underline-offset-4 hover:underline"
            >
              {TEXT.BACK}
            </Link>
            {page.canEdit ? (
              <>
                <Button variant="secondary" onClick={() => setIsEditing(true)}>
                  {TEXT.EDIT}
                </Button>
                <Button variant="danger" onClick={() => setIsDeleting(true)}>
                  {TEXT.DELETE}
                </Button>
              </>
            ) : null}
          </>
        }
      />
      <p className="text-xs text-muted">
        {[
          TEXT.UPDATED(formatDate(article.updatedAt)),
          TEXT.VIEWS(formatNumber(article.viewCount)),
          ...article.tags,
        ].join(' · ')}
      </p>
      <div className="rounded-lg border border-line bg-surface p-4 text-sm leading-7 whitespace-pre-line">
        {article.body}
      </div>
      <Modal
        title={TEXT.EDIT}
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
      >
        {isEditing ? (
          <ArticleForm
            article={article}
            categories={page.categories}
            save={page.saveArticle}
            onDone={() => setIsEditing(false)}
          />
        ) : null}
      </Modal>
      <ConfirmModal
        title={TEXT.DELETE_TITLE}
        message={TEXT.DELETE_MESSAGE(article.title)}
        confirmLabel={TEXT.DELETE}
        isOpen={isDeleting}
        isBusy={page.deleteArticle.isBusy}
        error={page.deleteArticle.error}
        onConfirm={() =>
          page.deleteArticle.run(article.id, () => router.push(KNOWLEDGE_PATH))
        }
        onClose={() => setIsDeleting(false)}
      />
    </article>
  );
}
