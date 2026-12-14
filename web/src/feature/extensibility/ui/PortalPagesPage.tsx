'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { EXT_TEXT as TEXT } from '../constants/ext-text';
import type { PortalPageInfo } from '../hooks/types';
import { usePortalPagesSettings } from '../hooks/useConfigHub';

import { Hint } from './ext-ui';
import { PortalPageEditor } from './PortalPageEditor';
import { VersionsPanel } from './VersionsPanel';

export function PortalPagesPage() {
  const page = usePortalPagesSettings();
  const [editing, setEditing] = useState<PortalPageInfo | 'new' | null>(null);
  const current = editing === 'new' ? null : editing;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.PORTAL_PAGES_TITLE}
        actions={
          page.canEdit ? (
            <Button onClick={() => setEditing('new')}>{TEXT.NEW_PAGE}</Button>
          ) : null
        }
      />
      <Hint>{TEXT.PORTAL_PAGES_HINT}</Hint>
      <section className="rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && page.pages.length === 0 ? (
          <EmptyState text={TEXT.NO_PAGES} />
        ) : null}
        {page.pages.length > 0 ? (
          <DataTable
            caption={TEXT.PORTAL_PAGES_TITLE}
            heads={[TEXT.TITLE, TEXT.BLOCKS, TEXT.SORT_ORDER, TEXT.STATE, '']}
            rows={page.pages.map(item => ({
              key: item.id,
              cells: [
                item.title,
                formatNumber(item.blocks.length),
                formatNumber(item.sortOrder),
                <span key="state" className="flex flex-wrap gap-1">
                  <Chip
                    label={item.isPublished ? TEXT.PUBLISHED : TEXT.DRAFT}
                    tone={item.isPublished ? 'good' : 'neutral'}
                  />
                  {item.packageKey ? (
                    <Chip label={TEXT.PACKAGE_ITEM} tone="info" />
                  ) : null}
                </span>,
                page.canEdit ? (
                  <Button
                    key="edit"
                    variant="ghost"
                    onClick={() => setEditing(item)}
                  >
                    {TEXT.EDIT}
                  </Button>
                ) : (
                  ''
                ),
              ],
            }))}
          />
        ) : null}
      </section>
      <Modal
        title={current?.title ?? TEXT.NEW_PAGE}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        <PortalPageEditor
          key={current ? `${current.id}-${current.version}` : 'new'}
          page={current}
          types={page.types}
          save={page.save}
          onDone={() => setEditing(null)}
        />
        {current ? (
          <div className="mt-4">
            <VersionsPanel kind="portal_page" refId={current.id} />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
