'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import {
  formatDateTime,
  formatNumber,
  formatTomans,
} from '@/shared/utils/format';

import {
  ORDERS_TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/orders-text';
import { useOrderDetail } from '../hooks/useOrderDetail';

import { OrderForm } from './OrderForm';

const LINK_CLASS =
  'inline-flex min-h-6 items-center font-bold hover:underline focus-visible:outline-2 focus-visible:outline-accent';

interface OrderDetailProps {
  id: string;
  /** Record panels composed by the route (files, custom fields). */
  aside?: ReactNode;
}

export function OrderDetail({ id, aside }: OrderDetailProps) {
  const detail = useOrderDetail(id);
  const [isEditing, setIsEditing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const order = detail.order;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !order)
    return <ErrorNote text={ORDERS_TEXT.NOT_FOUND} />;

  const canInvoice =
    !order.invoiceId &&
    (order.status === 'confirmed' || order.status === 'fulfilled');
  const facts: [string, string][] = [
    [
      ORDERS_TEXT.SOURCE,
      order.sourceType === 'deal'
        ? ORDERS_TEXT.SOURCE_DEAL
        : ORDERS_TEXT.SOURCE_MANUAL,
    ],
    [ORDERS_TEXT.HANDOFF, order.handoffUserName ?? ORDERS_TEXT.NONE],
    [ORDERS_TEXT.CREATED, formatDateTime(order.createdAt)],
    [ORDERS_TEXT.CONFIRMED_AT, formatDateTime(order.confirmedAt)],
    [ORDERS_TEXT.FULFILLED_AT, formatDateTime(order.fulfilledAt)],
  ];
  if (order.status === 'cancelled')
    facts.push([
      ORDERS_TEXT.CANCELLED_AT,
      `${formatDateTime(order.cancelledAt)} · ${order.cancelReason ?? ''}`,
    ]);

  return (
    <div className="flex flex-col gap-4">
      <Link href="/orders" className={`${LINK_CLASS} text-sm text-muted`}>
        {ORDERS_TEXT.BACK}
      </Link>
      <PageHeader
        title={`${ORDERS_TEXT.TITLE} ${formatNumber(order.number)}`}
        actions={
          <>
            {order.status === 'draft' ? (
              <>
                <Button variant="secondary" onClick={() => setIsEditing(true)}>
                  {ORDERS_TEXT.EDIT}
                </Button>
                <Button
                  isBusy={detail.isBusy}
                  onClick={() => detail.changeStatus('confirmed')}
                >
                  {ORDERS_TEXT.CONFIRM}
                </Button>
              </>
            ) : null}
            {order.status === 'confirmed' ? (
              <Button
                isBusy={detail.isBusy}
                onClick={() => detail.changeStatus('fulfilled')}
              >
                {ORDERS_TEXT.FULFIL}
              </Button>
            ) : null}
            {canInvoice ? (
              <Button
                variant="secondary"
                isBusy={detail.isBusy}
                onClick={detail.makeInvoice}
              >
                {ORDERS_TEXT.MAKE_INVOICE}
              </Button>
            ) : null}
            {order.status === 'draft' || order.status === 'confirmed' ? (
              <Button variant="danger" onClick={() => setIsCancelling(true)}>
                {ORDERS_TEXT.CANCEL}
              </Button>
            ) : null}
          </>
        }
      />
      {detail.actionError ? <ErrorNote text={detail.actionError} /> : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Panel title={ORDERS_TEXT.ITEMS}>
            <table className="w-full text-sm">
              <thead className="text-muted">
                <tr>
                  <th scope="col" className="py-1 text-start">
                    {ORDERS_TEXT.ITEM_DESCRIPTION}
                  </th>
                  <th scope="col" className="py-1 text-start">
                    {ORDERS_TEXT.QUANTITY}
                  </th>
                  <th scope="col" className="py-1 text-start">
                    {ORDERS_TEXT.LINE_TOTAL}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.items.map(item => (
                  <tr key={item.id}>
                    <td className="py-2">{item.description}</td>
                    <td className="py-2">{formatNumber(item.quantity)}</td>
                    <td className="py-2 whitespace-nowrap">
                      {formatTomans(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-end text-sm">
              {ORDERS_TEXT.TOTAL}: <strong>{formatTomans(order.total)}</strong>
            </p>
          </Panel>
          {aside}
        </div>
        <Panel title={ORDERS_TEXT.DETAILS}>
          <div className="mb-3">
            <Chip
              label={STATUS_LABELS[order.status]}
              tone={STATUS_TONES[order.status]}
            />
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="whitespace-nowrap text-muted">{label}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ))}
          </dl>
          {order.notes ? <p className="mt-3 text-sm">{order.notes}</p> : null}
          <div className="mt-3 flex flex-col gap-1 text-sm">
            <Link href={`/contacts/${order.contactId}`} className={LINK_CLASS}>
              {ORDERS_TEXT.OPEN_CONTACT}:{' '}
              {order.contactName ?? ORDERS_TEXT.NONE}
            </Link>
            {order.invoiceId ? (
              <Link
                href={`/invoices/${order.invoiceId}`}
                className={LINK_CLASS}
              >
                {ORDERS_TEXT.OPEN_INVOICE}
              </Link>
            ) : null}
          </div>
        </Panel>
      </div>
      <Modal
        title={ORDERS_TEXT.EDIT}
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
      >
        <OrderForm order={order} onSaved={() => setIsEditing(false)} />
      </Modal>
      <Modal
        title={ORDERS_TEXT.CANCEL}
        isOpen={isCancelling}
        onClose={() => setIsCancelling(false)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={event => {
            event.preventDefault();
            detail.changeStatus('cancelled', reason.trim(), () =>
              setIsCancelling(false)
            );
          }}
        >
          <TextField
            label={ORDERS_TEXT.CANCEL_REASON}
            value={reason}
            onChange={event => setReason(event.target.value)}
            required
          />
          <div className="flex justify-end">
            <Button type="submit" variant="danger" isBusy={detail.isBusy}>
              {ORDERS_TEXT.CANCEL}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
