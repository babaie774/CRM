import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';

import {
  INVOICES_TEXT as TEXT,
  PAYMENT_PATHS,
} from '../constants/invoices-text';

/** A link from a contact page to the contact's statement (18.10). */
export function ContactStatementLink({ contactId }: { contactId: string }) {
  return (
    <Panel title={TEXT.STATEMENT}>
      <Link
        href={PAYMENT_PATHS.statement(contactId)}
        className="inline-flex min-h-9 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
      >
        {TEXT.OPEN_STATEMENT}
      </Link>
    </Panel>
  );
}
