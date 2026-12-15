'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';

import { CLINIC_INSURANCE_TEXT as TEXT } from '../constants/clinic-insurance-text';
import type { Prescription } from '../hooks/types';
import type { VisitPrescriptionsState } from '../hooks/usePrescriptions';

const CODE_MAX = 40;

interface ActionsProps {
  prescription: Prescription;
  page: VisitPrescriptionsState;
  onEdit: () => void;
  onDelete: () => void;
}

/** Edit, delete and register a draft or failed prescription. */
export function PrescriptionActions(props: ActionsProps) {
  const { prescription, page } = props;
  const [trackingCode, setTrackingCode] = useState('');

  const register = (event: FormEvent) => {
    event.preventDefault();
    page.send.run({ id: prescription.id, trackingCode: trackingCode.trim() });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={props.onEdit}>
          {TEXT.EDIT}
        </Button>
        <Button variant="danger" onClick={props.onDelete}>
          {TEXT.DELETE}
        </Button>
        {page.isManual ? null : (
          <Button
            isBusy={page.send.isBusy}
            onClick={() => page.send.run({ id: prescription.id })}
          >
            {TEXT.SEND}
          </Button>
        )}
      </div>
      {page.isManual ? (
        <form onSubmit={register} className="flex flex-wrap items-end gap-2">
          <TextField
            label={TEXT.TRACKING_CODE}
            dir="ltr"
            required
            maxLength={CODE_MAX}
            value={trackingCode}
            onChange={event => setTrackingCode(event.target.value)}
          />
          <Button type="submit" isBusy={page.send.isBusy}>
            {TEXT.REGISTER}
          </Button>
        </form>
      ) : null}
      {page.send.error ? (
        <p role="alert" className="text-sm text-danger">
          {page.send.error}
        </p>
      ) : null}
    </div>
  );
}
