'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { TICKET_EDIT_TEXT as TEXT } from '../constants/tickets-text';
import type { TicketCategory } from '../hooks/types';
import { useTicketCategories } from '../hooks/useTicketCategories';

import { TicketCategoryForm } from './TicketCategoryForm';

/** Ticket categories, their deadlines and default owners (06.07). */
export function TicketCategoriesPage() {
  const page = useTicketCategories();
  const [editing, setEditing] = useState<TicketCategory | 'new' | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const userName = (id: string | null) =>
    page.users.find(user => user.value === id)?.label;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.CATEGORIES}
        actions={
          <Button onClick={() => setEditing('new')}>{TEXT.CATEGORY_NEW}</Button>
        }
      />
      <p className="text-sm text-muted">{TEXT.CATEGORIES_HINT}</p>
      <section className="rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.CATEGORIES_EMPTY} /> : null}
        {!page.isLoading && page.items.length === 0 ? (
          <EmptyState text={TEXT.CATEGORIES_EMPTY} />
        ) : null}
        <ul className="divide-y divide-line">
          {page.items.map(item => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex flex-col gap-1 text-sm">
                <span className="flex flex-wrap items-center gap-2 font-bold">
                  {item.name}
                  <Chip
                    label={item.isActive ? TEXT.ACTIVE : TEXT.INACTIVE}
                    tone={item.isActive ? 'good' : 'neutral'}
                  />
                </span>
                <span className="text-xs text-muted">
                  {TEXT.HOURS(
                    formatNumber(item.responseHours),
                    formatNumber(item.resolveHours)
                  )}
                  {userName(item.defaultAssigneeUserId)
                    ? ` · ${userName(item.defaultAssigneeUserId)}`
                    : ''}
                </span>
              </div>
              <span className="flex gap-2">
                <Button variant="secondary" onClick={() => setEditing(item)}>
                  {TEXT.CATEGORY_EDIT}
                </Button>
                <Button variant="ghost" onClick={() => setDeleting(item.id)}>
                  {TEXT.CATEGORY_DELETE}
                </Button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <Modal
        title={editing === 'new' ? TEXT.CATEGORY_NEW : TEXT.CATEGORY_EDIT}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing !== null ? (
          <TicketCategoryForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            users={page.users}
            save={page.save}
            onSaved={() => setEditing(null)}
          />
        ) : null}
      </Modal>
      <ConfirmModal
        title={TEXT.CATEGORY_DELETE}
        message={TEXT.CATEGORY_DELETE_CONFIRM}
        confirmLabel={TEXT.CATEGORY_DELETE}
        isOpen={deleting !== null}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onConfirm={() =>
          deleting && page.remove.run(deleting, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
