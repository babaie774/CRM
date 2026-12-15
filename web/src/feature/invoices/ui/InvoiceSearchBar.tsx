'use client';

import { TextField } from '@/shared/components/base/Field';

import { INVOICES_TEXT as TEXT } from '../constants/invoices-text';

interface InvoiceSearchBarProps {
  number: string;
  issuedFrom: string;
  issuedTo: string;
  onChange: (changes: { number?: string; from?: string; to?: string }) => void;
}

/** Find a document by number or by issue date range (09.08). */
export function InvoiceSearchBar(props: InvoiceSearchBarProps) {
  return (
    <div className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-3">
      <TextField
        label={TEXT.NUMBER_SEARCH}
        type="search"
        inputMode="numeric"
        dir="ltr"
        defaultValue={props.number}
        onChange={event =>
          props.onChange({ number: event.target.value || undefined })
        }
      />
      <TextField
        label={TEXT.ISSUED_FROM}
        type="date"
        value={props.issuedFrom}
        onChange={event =>
          props.onChange({ from: event.target.value || undefined })
        }
      />
      <TextField
        label={TEXT.ISSUED_TO}
        type="date"
        value={props.issuedTo}
        onChange={event =>
          props.onChange({ to: event.target.value || undefined })
        }
      />
    </div>
  );
}
