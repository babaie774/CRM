'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  DELIVERY_LABELS,
  DELIVERY_TONES,
  INTEGRATIONS_TEXT,
} from '../constants/integrations-text';
import { useWebhookDeliveries } from '../hooks/useWebhooks';

const HEAD_CLASS = 'px-2 py-1 text-start whitespace-nowrap';

interface WebhookDeliveriesProps {
  webhookId: string;
  isBusy: boolean;
  onRedeliver: (deliveryId: string) => void;
}

export function WebhookDeliveries({
  webhookId,
  isBusy,
  onRedeliver,
}: WebhookDeliveriesProps) {
  const list = useWebhookDeliveries(webhookId);
  const items = list.result?.items ?? [];

  if (list.isLoading) return <LoadingRows />;
  if (list.hasError) return <ErrorNote text={INTEGRATIONS_TEXT.LOAD_ERROR} />;
  if (items.length === 0)
    return <EmptyState text={INTEGRATIONS_TEXT.NO_DELIVERIES} />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-muted">
          <tr>
            <th scope="col" className={HEAD_CLASS}>
              {INTEGRATIONS_TEXT.EVENT}
            </th>
            <th scope="col" className={HEAD_CLASS}>
              {INTEGRATIONS_TEXT.STATUS}
            </th>
            <th scope="col" className={HEAD_CLASS}>
              {INTEGRATIONS_TEXT.ATTEMPTS}
            </th>
            <th scope="col" className={HEAD_CLASS}>
              {INTEGRATIONS_TEXT.WHEN}
            </th>
            <th scope="col" className={HEAD_CLASS}>
              {INTEGRATIONS_TEXT.ERROR}
            </th>
            <th scope="col" className={HEAD_CLASS}>
              <span className="sr-only">{INTEGRATIONS_TEXT.REDELIVER}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map(item => (
            <tr key={item.id}>
              <td className="px-2 py-1" dir="ltr">
                {item.event}
              </td>
              <td className="px-2 py-1">
                <Chip
                  label={DELIVERY_LABELS[item.status]}
                  tone={DELIVERY_TONES[item.status]}
                />
              </td>
              <td className="px-2 py-1">{formatNumber(item.attempts)}</td>
              <td className="px-2 py-1 whitespace-nowrap">
                {formatDateTime(item.createdAt)}
              </td>
              <td
                className="max-w-48 truncate px-2 py-1 text-xs text-muted"
                dir="ltr"
              >
                {item.lastError ?? INTEGRATIONS_TEXT.NONE}
              </td>
              <td className="px-2 py-1">
                {item.status === 'failed' ? (
                  <Button
                    variant="ghost"
                    isBusy={isBusy}
                    onClick={() => onRedeliver(item.id)}
                  >
                    {INTEGRATIONS_TEXT.REDELIVER}
                  </Button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
    </div>
  );
}
