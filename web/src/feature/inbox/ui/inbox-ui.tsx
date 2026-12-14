'use client';

import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';

import { INBOX_TEXT as TEXT } from '../constants/inbox-text';

const COPIED_RESET_MS = 2000;

export const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted">{children}</p>;
}

/** A read-only value with a copy button (webhook address, embed code). */
export function CopyField({ label, value }: { label: string; value: string }) {
  const [isCopied, setIsCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), COPIED_RESET_MS);
  };

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-bold text-muted">{label}</span>
      <div className="flex items-center gap-2">
        <code
          dir="ltr"
          className="min-w-0 flex-1 truncate rounded-md border border-line bg-page px-2 py-1 text-xs"
        >
          {value}
        </code>
        <Button
          variant="secondary"
          aria-label={`${TEXT.COPY} ${label}`}
          onClick={() => void copy()}
        >
          <span aria-live="polite">{isCopied ? TEXT.COPIED : TEXT.COPY}</span>
        </Button>
      </div>
    </div>
  );
}
