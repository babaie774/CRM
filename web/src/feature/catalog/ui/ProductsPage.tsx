'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  formatNumber,
  formatTomans,
  todayInputDate,
} from '@/shared/utils/format';

import { CATALOG_TEXT as TEXT } from '../constants/catalog-text';
import type { Product } from '../hooks/types';
import { useProductsPage, type ActiveFilter } from '../hooks/useProducts';

import { ProductForm } from './ProductForm';
import { COMMON_TEXT } from '@/shared/constants/common-text';

const PAGE_LIMIT = 30;

/** The product and service catalog (18.01). */
export function ProductsPage() {
  const page = useProductsPage();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          page.canEdit ? (
            <Button onClick={() => setEditing('new')}>{TEXT.NEW}</Button>
          ) : null
        }
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      {editing ? (
        <ProductForm
          key={editing === 'new' ? 'new' : editing.id}
          product={editing === 'new' ? null : editing}
          save={page.save}
          onDone={() => setEditing(null)}
        />
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.SEARCH}
          type="search"
          value={page.search}
          onChange={event => page.setSearch(event.target.value)}
        />
        <SelectField
          label={TEXT.SHOW}
          value={page.active}
          onChange={event => page.setActive(event.target.value as ActiveFilter)}
          options={[
            { value: 'active', label: TEXT.ACTIVE_ONLY },
            { value: 'inactive', label: TEXT.INACTIVE_ONLY },
            { value: 'all', label: TEXT.ALL },
          ]}
        />
      </div>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.products.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      {page.products.length > 0 ? (
        <DataTable
          caption={TEXT.CAPTION}
          heads={[
            TEXT.NAME,
            TEXT.SKU,
            TEXT.CATEGORY,
            TEXT.PRICE,
            TEXT.TAX,
            TEXT.STATUS,
            ...(page.canEdit ? [TEXT.ACTIONS] : []),
          ]}
          rows={page.products.map(product => ({
            key: product.id,
            cells: [
              product.name,
              product.sku ?? '—',
              product.category ?? '—',
              product.priceValidUntil &&
              product.priceValidUntil.slice(0, 10) < todayInputDate()
                ? `${formatTomans(product.unitPrice)} · ${TEXT.PRICE_EXPIRED}`
                : formatTomans(product.unitPrice),
              COMMON_TEXT.PERCENT(formatNumber(product.taxRate)),
              <Chip
                key="status"
                label={product.isActive ? TEXT.ACTIVE : TEXT.INACTIVE}
                tone={product.isActive ? 'good' : 'neutral'}
              />,
              ...(page.canEdit
                ? [
                    <span key="actions" className="flex gap-2">
                      <Button
                        variant="secondary"
                        aria-label={`${TEXT.EDIT} ${product.name}`}
                        onClick={() => setEditing(product)}
                      >
                        {TEXT.EDIT}
                      </Button>
                      <Button
                        variant="ghost"
                        aria-label={`${TEXT.DELETE} ${product.name}`}
                        onClick={() => setDeleting(product)}
                      >
                        {TEXT.DELETE}
                      </Button>
                    </span>,
                  ]
                : []),
            ],
          }))}
        />
      ) : null}
      <Pagination
        page={page.page}
        limit={PAGE_LIMIT}
        total={page.total}
        onChange={page.setPage}
      />
      <ConfirmModal
        title={TEXT.DELETE}
        message={TEXT.DELETE_CONFIRM(deleting?.name ?? '')}
        confirmLabel={TEXT.DELETE}
        isOpen={deleting !== null}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onConfirm={() =>
          deleting && page.remove.run(deleting.id, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
