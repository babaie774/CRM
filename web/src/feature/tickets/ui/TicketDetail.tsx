'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import {
  TICKET_DETAIL_TEXT,
  TICKET_EDIT_TEXT,
} from '../constants/tickets-text';
import { useTicketDetail } from '../hooks/useTicketDetail';

import { TicketConversation } from './TicketConversation';
import { TicketEditPanel } from './TicketEditPanel';
import { TicketInfoPanel } from './TicketInfoPanel';
import { TicketRatingPanel } from './TicketRatingPanel';

export function TicketDetail({
  id,
  aside,
}: {
  id: string;
  /** Record panels composed by the route (custom fields, files). */
  aside?: ReactNode;
}) {
  const detail = useTicketDetail(id);
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEscalating, setIsEscalating] = useState(false);
  const [escalateNote, setEscalateNote] = useState('');
  const ticket = detail.ticket;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !ticket)
    return <ErrorNote text={TICKET_DETAIL_TEXT.LOAD_ERROR} />;

  const submitEscalate = (event: FormEvent) => {
    event.preventDefault();
    detail.escalate(escalateNote, () => {
      setIsEscalating(false);
      setEscalateNote('');
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/tickets"
        className="inline-flex min-h-6 w-fit items-center text-sm text-muted hover:underline"
      >
        {TICKET_DETAIL_TEXT.BACK}
      </Link>
      <PageHeader
        title={`#${formatNumber(ticket.number)} · ${ticket.subject}`}
        actions={
          <>
            {detail.canTake ? (
              <Button isBusy={detail.isBusy} onClick={detail.take}>
                {TICKET_DETAIL_TEXT.TAKE}
              </Button>
            ) : null}
            {detail.canRelease ? (
              <Button variant="secondary" onClick={detail.release}>
                {TICKET_DETAIL_TEXT.RELEASE}
              </Button>
            ) : null}
            {!detail.isClosed ? (
              <Button variant="secondary" onClick={() => setIsEscalating(true)}>
                {TICKET_DETAIL_TEXT.ESCALATE}
              </Button>
            ) : null}
            {!detail.isClosed ? (
              <Button
                variant="secondary"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing
                  ? TICKET_EDIT_TEXT.CLOSE_EDIT
                  : TICKET_EDIT_TEXT.EDIT}
              </Button>
            ) : null}
            {detail.canDelete ? (
              <Button variant="danger" onClick={() => setIsDeleting(true)}>
                {TICKET_EDIT_TEXT.DELETE}
              </Button>
            ) : null}
          </>
        }
      />
      {detail.actionError ? <ErrorNote text={detail.actionError} /> : null}
      {isEditing && !detail.isClosed ? (
        <TicketEditPanel
          key={ticket.id}
          ticket={ticket}
          onSaved={() => setIsEditing(false)}
        />
      ) : null}
      <ConfirmModal
        title={TICKET_EDIT_TEXT.DELETE}
        message={TICKET_EDIT_TEXT.DELETE_CONFIRM}
        confirmLabel={TICKET_EDIT_TEXT.DELETE}
        isOpen={isDeleting}
        isBusy={detail.remove.isBusy}
        error={detail.remove.error}
        onConfirm={() => detail.remove.run(id, () => router.push('/tickets'))}
        onClose={() => setIsDeleting(false)}
      />
      {detail.isClosed ? (
        <p className="rounded-md bg-page px-3 py-2 text-sm text-muted">
          {TICKET_DETAIL_TEXT.CLOSED_NOTE}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4">
          <TicketInfoPanel ticket={ticket} detail={detail} />
          {detail.canRate ? (
            <TicketRatingPanel ticket={ticket} detail={detail} />
          ) : null}
        </div>
        <TicketConversation ticket={ticket} detail={detail} />
      </div>
      {aside ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{aside}</div>
      ) : null}
      <Modal
        title={TICKET_DETAIL_TEXT.ESCALATE}
        isOpen={isEscalating}
        onClose={() => setIsEscalating(false)}
      >
        <form onSubmit={submitEscalate} className="flex flex-col gap-3">
          <TextField
            label={TICKET_DETAIL_TEXT.ESCALATE_NOTE}
            value={escalateNote}
            onChange={event => setEscalateNote(event.target.value)}
          />
          <div className="flex justify-end">
            <Button type="submit" isBusy={detail.isBusy}>
              {TICKET_DETAIL_TEXT.ESCALATE}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
