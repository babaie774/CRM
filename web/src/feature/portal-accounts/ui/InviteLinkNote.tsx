'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';

import { PORTAL_ACCOUNTS_TEXT } from '../constants/portal-accounts-text';

export function InviteLinkNote({
  url,
  onDone,
}: {
  url: string;
  onDone: () => void;
}) {
  const [isCopied, setIsCopied] = useState(false);
  return (
    <div
      role="status"
      className="mb-3 flex flex-col gap-2 rounded-md border border-info-soft bg-info-soft p-3 text-sm"
    >
      <p>{PORTAL_ACCOUNTS_TEXT.INVITE_LINK}</p>
      <p dir="ltr" className="font-mono text-xs break-all">
        {url}
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={() =>
            void navigator.clipboard
              .writeText(url)
              .then(() => setIsCopied(true))
          }
        >
          {isCopied ? PORTAL_ACCOUNTS_TEXT.COPIED : PORTAL_ACCOUNTS_TEXT.COPY}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          {PORTAL_ACCOUNTS_TEXT.DONE}
        </Button>
      </div>
    </div>
  );
}
