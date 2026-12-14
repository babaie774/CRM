'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  ORDERS_TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/orders-text';
import { useOrderList } from '../hooks/useOrderList';

import { OrderForm } from './OrderForm';

const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const HEAD_CLASS = 'px-4 py-2 text-start whitespace-nowrap';

export function OrderList() {
  const list = useOrderList();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const items = list.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={ORDERS_TEXT.TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>{ORDERS_TEXT.NEW}</Button>
        }
      />
      <div className="max-w-xs">
        <SelectField
          label={ORDERS_TEXT.STATUS}
          options={STATUS_OPTIONS}
          placeholder={ORDERS_TEXT.ALL_STATUSES}
          value={list.status}
          onChange={event => list.setStatus(event.target.value)}
        />
      </div>
      <section
        aria-label={ORDERS_TEXT.TITLE}
        className="overflow-x-auto rounded-lg border border-line bg-surface"
      >
        {list.isLoading ? <LoadingRows /> : null}
        {list.hasError ? <ErrorNote text={ORDERS_TEXT.LOAD_ERROR} /> : null}
        {list.result && items.length === 0 ? (
          <EmptyState text={ORDERS_TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-page text-muted">
              <tr>
                <th scope="col" className={HEAD_CLASS}>
                  {ORDERS_TEXT.NUMBER}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {ORDERS_TEXT.CONTACT}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {ORDERS_TEXT.STATUS}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {ORDERS_TEXT.TOTAL}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {ORDERS_TEXT.HANDOFF}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {ORDERS_TEXT.CREATED}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map(order => (
                <tr key={order.id} className="hover:bg-page">
                  <td className="px-4 py-2 font-bold whitespace-nowrap">
                    <Link
                      href={`/orders/${order.id}`}
                      className="inline-flex min-h-6 min-w-6 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {formatNumber(order.number)}
                    </Link>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {order.contactName ?? ORDERS_TEXT.NONE}
                  </td>
                  <td className="px-4 py-2">
                    <Chip
                      label={STATUS_LABELS[order.status]}
                      tone={STATUS_TONES[order.status]}
                    />
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {formatTomans(order.total)}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {order.handoffUserName ?? ORDERS_TEXT.NONE}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-muted">
                    {formatDate(order.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>
      {list.result ? (
        <>
          <p className="text-xs text-muted">
            {ORDERS_TEXT.COUNT(formatNumber(list.result.total))}
          </p>
          <Pagination
            page={list.page}
            limit={list.result.limit}
            total={list.result.total}
            onChange={list.setPage}
          />
        </>
      ) : null}
      <Modal
        title={ORDERS_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <OrderForm onSaved={order => router.push(`/orders/${order.id}`)} />
      </Modal>
    </div>
  );
}
