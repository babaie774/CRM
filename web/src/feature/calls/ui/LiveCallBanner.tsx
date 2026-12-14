'use client';

import Link from 'next/link';

import { LIVE_TEXT } from '../constants/calls-text';
import { useLiveCalls } from '../hooks/useLiveCalls';

/** Screen pop: the caller's file for the user's ringing or open call. */
export function LiveCallBanner() {
  const calls = useLiveCalls();
  if (calls.length === 0) return null;

  return (
    <section
      aria-label={LIVE_TEXT.REGION}
      aria-live="polite"
      className="flex flex-col gap-2 border-b border-line bg-info-soft px-4 py-2 md:px-6"
    >
      {calls.map(call => {
        const who = call.contactName ?? call.customerNumber;
        const text =
          call.status === 'answered'
            ? LIVE_TEXT.TALKING(who)
            : LIVE_TEXT.RINGING(who);
        return (
          <p
            key={call.id}
            className="flex flex-wrap items-center gap-3 text-sm font-bold text-info"
          >
            <span>{text}</span>
            {call.contactId ? (
              <Link
                href={`/contacts/${call.contactId}`}
                className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
              >
                {LIVE_TEXT.OPEN}
              </Link>
            ) : (
              <span className="font-normal">{LIVE_TEXT.UNKNOWN}</span>
            )}
          </p>
        );
      })}
    </section>
  );
}
