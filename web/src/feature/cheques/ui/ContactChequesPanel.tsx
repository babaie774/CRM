'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import { LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  CHEQUE_PATHS,
  CHEQUE_TEXT as TEXT,
  DIRECTION_LABELS,
} from '../constants/cheque-text';
import { useContactCheques } from '../hooks/useContactCheques';

import { Hint, linkClass, StatusChip } from './cheque-ui';

/** The contact's cheques on the contact page, for managers (18.19). */
export function ContactChequesPanel({ contactId }: { contactId: string }) {
  const cheques = useContactCheques(contactId);
  if (!cheques.isOn) return null;
  return (
    <Panel title={TEXT.TITLE}>
      {cheques.isLoading ? <LoadingRows /> : null}
      {!cheques.isLoading && cheques.items.length === 0 ? (
        <Hint>{TEXT.CONTACT_NONE}</Hint>
      ) : null}
      <ul className="flex flex-col gap-3 text-sm">
        {cheques.items.map(cheque => (
          <li key={cheque.id} className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link href={CHEQUE_PATHS.one(cheque.id)} className={linkClass}>
                {`${DIRECTION_LABELS[cheque.direction]} · ${formatTomans(cheque.amount)}`}
              </Link>
              <StatusChip status={cheque.status} />
            </div>
            <span className="text-xs text-muted">
              {`${TEXT.DUE_DATE}: ${formatDate(cheque.dueDate)}`}
            </span>
          </li>
        ))}
      </ul>
      <Link
        href={CHEQUE_PATHS.create}
        className={`${linkClass} mt-2 text-sm`}
      >
        {TEXT.NEW}
      </Link>
    </Panel>
  );
}
