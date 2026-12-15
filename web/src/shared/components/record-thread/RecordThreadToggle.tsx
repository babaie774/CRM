'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { RECORD_THREAD_TOGGLE_TEXT as TEXT } from '@/shared/constants/record-thread-text';
import {
  usePortalRecordThread,
  useStaffRecordThread,
} from '@/shared/hooks/useRecordThread';

import { RecordThreadPanel } from './RecordThreadPanel';

interface ThreadProps {
  relatedType: string;
  relatedId: string;
}

function StaffThread(props: ThreadProps) {
  return <RecordThreadPanel thread={useStaffRecordThread(props)} />;
}

function PortalThread(props: ThreadProps) {
  return <RecordThreadPanel thread={usePortalRecordThread(props)} />;
}

/** Opens the talk under a record on demand, in the panel or the portal (25.25). */
export function RecordThreadToggle({
  side,
  ...props
}: ThreadProps & { side: 'staff' | 'portal' }) {
  const [isOpen, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div>
        <Button
          variant="ghost"
          aria-expanded={isOpen}
          onClick={() => setOpen(value => !value)}
        >
          {isOpen ? TEXT.HIDE : TEXT.SHOW}
        </Button>
      </div>
      {isOpen ? (
        side === 'staff' ? (
          <StaffThread {...props} />
        ) : (
          <PortalThread {...props} />
        )
      ) : null}
    </div>
  );
}
