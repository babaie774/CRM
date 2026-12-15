'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { formatDateTime } from '@/shared/utils/format';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';
import type { Booking, CancelResult } from '../hooks/types';
import type { ClinicBookingsPageState } from '../hooks/useClinicBookings';

import { localToIso, money, tomanInput } from './clinic-ui';

export type BookingAction = 'move' | 'cancel' | 'deposit';

interface BookingActionModalProps {
  booking: Booking;
  action: BookingAction;
  page: ClinicBookingsPageState;
  onClose: () => void;
}

const TITLES: Record<BookingAction, string> = {
  move: TEXT.MOVE,
  cancel: TEXT.CANCEL,
  deposit: TEXT.RECORD_DEPOSIT,
};

/** Move, cancel or deposit for one booking, with the cancel rule's result. */
export function BookingActionModal(props: BookingActionModalProps) {
  const { booking, action, page } = props;
  const [when, setWhen] = useState('');
  const [amount, setAmount] = useState('');
  const [isByClinic, setIsByClinic] = useState(false);
  const [result, setResult] = useState<CancelResult | null>(null);
  const mutation = {
    move: page.reschedule,
    cancel: page.cancel,
    deposit: page.deposit,
  }[action];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (action === 'move') {
      page.reschedule.run(
        { id: booking.id, startsAt: localToIso(when), isByClinic },
        props.onClose
      );
    } else if (action === 'cancel') {
      page.cancel.run({ id: booking.id, isByClinic }, setResult);
    } else {
      page.deposit.run(
        { id: booking.id, amount: tomanInput(amount) },
        props.onClose
      );
    }
  };

  return (
    <Modal title={TITLES[action]} isOpen onClose={props.onClose}>
      <p className="mb-3 text-sm">
        {booking.contactName}
        {COMMON_TEXT.LIST_SEPARATOR}
        {formatDateTime(booking.startsAt)}
      </p>
      {result ? (
        <p role="status" className="text-sm">
          {TEXT.CANCEL_RESULT(
            money(result.refund),
            money(result.fee),
            String(result.offered)
          )}
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          {action === 'move' ? (
            <TextField
              label={TEXT.NEW_TIME}
              type="datetime-local"
              required
              value={when}
              onChange={event => setWhen(event.target.value)}
            />
          ) : null}
          {action === 'deposit' ? (
            <TextField
              label={TEXT.DEPOSIT_PAID}
              type="number"
              min={1}
              required
              value={amount}
              onChange={event => setAmount(event.target.value)}
            />
          ) : null}
          {action === 'deposit' ? null : (
            <CheckboxField
              label={TEXT.BY_CLINIC}
              checked={isByClinic}
              onChange={setIsByClinic}
            />
          )}
          <FormFooter
            label={TITLES[action]}
            isSaving={mutation.isBusy}
            error={mutation.error}
          />
        </form>
      )}
    </Modal>
  );
}
