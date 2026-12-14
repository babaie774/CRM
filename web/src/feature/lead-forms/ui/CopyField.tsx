'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';

import { LEAD_FORMS_TEXT } from '../constants/lead-forms-text';

const COPIED_RESET_MS = 2000;

/** A read-only value with a copy button (public link, embed code). */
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
          aria-label={`${LEAD_FORMS_TEXT.COPY} ${label}`}
          onClick={() => void copy()}
        >
          <span aria-live="polite">
            {isCopied ? LEAD_FORMS_TEXT.COPIED : LEAD_FORMS_TEXT.COPY}
          </span>
        </Button>
      </div>
    </div>
  );
}
