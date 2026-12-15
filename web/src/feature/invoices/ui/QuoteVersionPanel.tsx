'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/shared/components/base/Button';
import { Panel } from '@/shared/components/base/Panel';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatNumber } from '@/shared/utils/format';

import { INVOICES_TEXT as TEXT } from '../constants/invoices-text';
import type { Invoice, QuoteDecision } from '../hooks/types';

const OPEN: Invoice['status'][] = ['draft', 'sent', 'accepted'];
const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

interface QuoteVersionPanelProps {
  invoice: Invoice;
  revise: MutationState<string, Invoice>;
  decide: MutationState<{ id: string; status: QuoteDecision }, Invoice>;
}

/** Quote versions, the customer's answer and a new revision (09.05, 09.06). */
export function QuoteVersionPanel({
  invoice,
  revise,
  decide,
}: QuoteVersionPanelProps) {
  const router = useRouter();
  const isOpen = OPEN.includes(invoice.status);
  const decisions: [QuoteDecision, string][] = [
    ['sent', TEXT.MARK_SENT],
    ['accepted', TEXT.MARK_ACCEPTED],
    ['rejected', TEXT.MARK_REJECTED],
  ];

  return (
    <Panel title={TEXT.VERSION_PANEL}>
      <div className="flex flex-col gap-3 text-sm">
        <p className="font-bold">
          {TEXT.VERSION(formatNumber(invoice.version))}
        </p>
        {invoice.previousVersionId ? (
          <Link
            href={`/invoices/${invoice.previousVersionId}`}
            className={linkClass}
          >
            {TEXT.PREVIOUS_VERSION}
          </Link>
        ) : null}
        {isOpen ? (
          <>
            <div className="flex flex-wrap gap-2">
              {decisions
                .filter(([status]) => status !== invoice.status)
                .map(([status, label]) => (
                  <Button
                    key={status}
                    variant="secondary"
                    isBusy={decide.isBusy}
                    onClick={() => decide.run({ id: invoice.id, status })}
                  >
                    {label}
                  </Button>
                ))}
            </div>
            <p className="text-xs text-muted">{TEXT.REVISE_HINT}</p>
            <div>
              <Button
                variant="secondary"
                isBusy={revise.isBusy}
                onClick={() =>
                  revise.run(invoice.id, next =>
                    router.push(`/invoices/${next.id}`)
                  )
                }
              >
                {TEXT.REVISE}
              </Button>
            </div>
          </>
        ) : null}
        {(decide.error ?? revise.error) ? (
          <p role="alert" className="text-danger">
            {decide.error ?? revise.error}
          </p>
        ) : null}
      </div>
    </Panel>
  );
}
