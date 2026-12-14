import Link from 'next/link';

import type { Referrer } from '../hooks/types';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { CAMPAIGNS_TEXT } from '../constants/campaigns-text';

/** Contacts who referred the most leads (feature 04.10). */
export function ReferrersPanel({ referrers }: { referrers: Referrer[] }) {
  return (
    <Panel title={CAMPAIGNS_TEXT.REFERRERS}>
      {referrers.length === 0 ? (
        <EmptyState text={CAMPAIGNS_TEXT.REFERRERS_EMPTY} />
      ) : (
        <ul className="divide-y divide-line">
          {referrers.map(referrer => (
            <li
              key={referrer.contactId}
              className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
            >
              <Link
                href={`/contacts/${referrer.contactId}`}
                className="inline-flex min-h-6 items-center font-bold hover:underline"
              >
                {referrer.contactName ?? CAMPAIGNS_TEXT.NO_DATA}
              </Link>
              <span className="text-muted">
                {CAMPAIGNS_TEXT.REFERRER_LINE(
                  formatNumber(referrer.leads),
                  formatNumber(referrer.customers)
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
