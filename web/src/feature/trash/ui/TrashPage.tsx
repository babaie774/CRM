'use client';

import { Button } from '@/shared/components/base/Button';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  formatDate,
  formatDateTime,
  formatNumber,
} from '@/shared/utils/format';

import { TRASH_TEXT, trashTypeLabel } from '../constants/trash-text';
import { useTrash } from '../hooks/useTrash';

const HEAD_CLASS = 'px-4 py-2 text-start whitespace-nowrap';

export function TrashPage() {
  const trash = useTrash();
  const items = trash.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TRASH_TEXT.TITLE} />
      <p className="text-sm text-muted">{TRASH_TEXT.HINT}</p>
      <div
        role="group"
        aria-label={TRASH_TEXT.TYPES}
        className="flex flex-wrap gap-2"
      >
        {trash.types.map(entry => (
          <Button
            key={entry.type}
            variant={entry.type === trash.type ? 'primary' : 'secondary'}
            aria-pressed={entry.type === trash.type}
            onClick={() => trash.setType(entry.type)}
          >
            {trashTypeLabel(entry.type)} ({formatNumber(entry.count)})
          </Button>
        ))}
      </div>
      {trash.restoredTitle ? (
        <p role="status" className="text-sm text-good">
          {TRASH_TEXT.RESTORED(trash.restoredTitle)}
        </p>
      ) : null}
      {trash.restoreError ? <ErrorNote text={trash.restoreError} /> : null}
      <section
        aria-label={trashTypeLabel(trash.type)}
        className="rounded-lg border border-line bg-surface"
      >
        {trash.isLoading ? <LoadingRows /> : null}
        {trash.hasError ? <ErrorNote text={TRASH_TEXT.LOAD_ERROR} /> : null}
        {!trash.isLoading && !trash.hasError && items.length === 0 ? (
          <EmptyState text={TRASH_TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className={HEAD_CLASS}>
                    {TRASH_TEXT.ITEM}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {TRASH_TEXT.DELETED_AT}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {TRASH_TEXT.PURGE_AT}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    <span className="sr-only">{TRASH_TEXT.RESTORE}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map(item => (
                  <tr key={item.id}>
                    <td className="px-4 py-2">
                      <p className="font-bold">{item.title}</p>
                      {item.subtitle ? (
                        <p className="text-xs text-muted">{item.subtitle}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {formatDateTime(item.deletedAt)}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {formatDate(item.purgeAt)}
                    </td>
                    <td className="px-4 py-2 text-end">
                      <Button
                        variant="secondary"
                        aria-label={TRASH_TEXT.RESTORE_LABEL(item.title)}
                        isBusy={trash.restoringId === item.id}
                        onClick={() => trash.restore(item)}
                      >
                        {TRASH_TEXT.RESTORE}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {trash.result && trash.result.total > trash.result.limit ? (
          <Pagination
            page={trash.page}
            limit={trash.result.limit}
            total={trash.result.total}
            onChange={trash.setPage}
          />
        ) : null}
      </section>
    </div>
  );
}
