'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_TONES,
  CLINIC_PATHS,
  CLINIC_TEXT as TEXT,
  DEPOSIT_LABELS,
} from '../constants/clinic-text';
import type { Booking } from '../hooks/types';
import { useClinicBookings } from '../hooks/useClinicBookings';

import { BookingActionModal, type BookingAction } from './BookingActionModal';
import { CheckInForm } from './CheckInForm';
import {
  ErrorLine,
  linkClass,
  localToIso,
  money,
  Note,
  tableShellClass,
  tomanInput,
} from './clinic-ui';
import { WaitlistPanel } from './WaitlistPanel';

/** Bookings for a week from a day, with deposit, move and cancel rules (25.11–25.13). */
export function ClinicBookingsPage() {
  const page = useClinicBookings();
  const [isCreating, setIsCreating] = useState(false);
  const [when, setWhen] = useState('');
  const [deposit, setDeposit] = useState('');
  const [open, setOpen] = useState<{
    booking: Booking;
    action: BookingAction;
  } | null>(null);
  const rows = [...page.rows].sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt)
  );
  const quickError =
    page.arrive.error ?? page.noShow.error ?? page.removeWaitlist.error;

  const actions = (booking: Booking) =>
    booking.status === 'booked' ? (
      <span className="flex flex-wrap gap-1">
        <Button
          variant="secondary"
          isBusy={page.arrive.isBusy}
          onClick={() => page.arrive.run(booking.id)}
        >
          {TEXT.ARRIVED}
        </Button>
        {booking.depositStatus === 'none' ? (
          <Button
            variant="ghost"
            onClick={() => setOpen({ booking, action: 'deposit' })}
          >
            {TEXT.DEPOSIT}
          </Button>
        ) : null}
        <Button
          variant="ghost"
          onClick={() => setOpen({ booking, action: 'move' })}
        >
          {TEXT.MOVE}
        </Button>
        <Button
          variant="ghost"
          onClick={() => setOpen({ booking, action: 'cancel' })}
        >
          {TEXT.CANCEL}
        </Button>
        <Button
          variant="ghost"
          isBusy={page.noShow.isBusy}
          onClick={() => page.noShow.run(booking.id)}
        >
          {TEXT.NO_SHOW}
        </Button>
      </span>
    ) : null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.BOOKINGS_TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>
            {TEXT.NEW_BOOKING}
          </Button>
        }
      />
      {page.staff.isReady && page.staff.services.length === 0 ? (
        <Note>{TEXT.NO_SERVICES}</Note>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-3">
          <TextField
            label={TEXT.BOOKINGS_FROM}
            type="date"
            value={page.from}
            onChange={event => page.setFrom(event.target.value)}
          />
          <ErrorLine text={quickError} />
          <section className={tableShellClass}>
            {page.isLoading ? <LoadingRows /> : null}
            {page.hasError ? <ErrorNote text={TEXT.BOOKINGS_ERROR} /> : null}
            {!page.isLoading && rows.length === 0 ? (
              <EmptyState text={TEXT.BOOKINGS_EMPTY} />
            ) : null}
            {rows.length > 0 ? (
              <DataTable
                caption={TEXT.BOOKINGS_TITLE}
                heads={[
                  TEXT.WHEN,
                  TEXT.PATIENT,
                  TEXT.DOCTOR,
                  TEXT.STATUS,
                  TEXT.DEPOSIT,
                  TEXT.ACTIONS,
                ]}
                rows={rows.map(booking => ({
                  key: booking.id,
                  cells: [
                    formatDateTime(booking.startsAt),
                    <span key="who" className="flex flex-col">
                      <Link
                        href={CLINIC_PATHS.patientOf(booking.contactId)}
                        className={linkClass}
                      >
                        {booking.contactName ?? TEXT.NO_VALUE}
                      </Link>
                      <span className="text-xs text-muted">
                        {booking.serviceName}
                      </span>
                    </span>,
                    booking.doctorName ?? TEXT.NO_VALUE,
                    <Chip
                      key="status"
                      label={BOOKING_STATUS_LABELS[booking.status]}
                      tone={BOOKING_STATUS_TONES[booking.status]}
                    />,
                    <span key="deposit" className="flex flex-col text-xs">
                      <span>{money(booking.depositAmount)}</span>
                      <span className="text-muted">
                        {DEPOSIT_LABELS[booking.depositStatus]}
                      </span>
                    </span>,
                    actions(booking),
                  ],
                }))}
              />
            ) : null}
          </section>
        </div>
        <WaitlistPanel page={page} />
      </div>
      <Modal
        title={TEXT.NEW_BOOKING}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <CheckInForm
          doctors={page.staff.doctors}
          services={page.staff.serviceOptions}
          label={TEXT.NEW_BOOKING}
          hasNote={false}
          isSaving={page.create.isBusy}
          error={page.create.error}
          onSubmit={values =>
            page.create.run(
              {
                contactId: values.contactId,
                doctorUserId: values.doctorUserId,
                serviceId: values.serviceId,
                startsAt: localToIso(when),
                depositPaid: deposit ? tomanInput(deposit) : undefined,
              },
              () => setIsCreating(false)
            )
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.WHEN}
              type="datetime-local"
              required
              value={when}
              onChange={event => setWhen(event.target.value)}
            />
            <TextField
              label={TEXT.DEPOSIT_PAID}
              type="number"
              min={0}
              value={deposit}
              onChange={event => setDeposit(event.target.value)}
            />
          </div>
        </CheckInForm>
      </Modal>
      {open ? (
        <BookingActionModal
          booking={open.booking}
          action={open.action}
          page={page}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  );
}
