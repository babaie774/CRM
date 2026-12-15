'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';

import { INVOICES_TEXT } from '../constants/invoices-text';

interface CancelInvoiceModalProps {
  isOpen: boolean;
  isBusy: boolean;
  error?: string;
  onCancel: (reason: string) => void;
  onClose: () => void;
}

export function CancelInvoiceModal(props: CancelInvoiceModalProps) {
  const [reason, setReason] = useState('');
  return (
    <Modal
      title={INVOICES_TEXT.CANCEL}
      isOpen={props.isOpen}
      onClose={props.onClose}
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={event => {
          event.preventDefault();
          props.onCancel(reason);
        }}
      >
        <p className="text-sm">{INVOICES_TEXT.CANCEL_MESSAGE}</p>
        <TextField
          label={INVOICES_TEXT.CANCEL_REASON}
          value={reason}
          onChange={event => setReason(event.target.value)}
          required
        />
        {props.error ? (
          <p role="alert" className="text-sm text-danger">
            {props.error}
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" variant="danger" isBusy={props.isBusy}>
            {INVOICES_TEXT.CANCEL}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
