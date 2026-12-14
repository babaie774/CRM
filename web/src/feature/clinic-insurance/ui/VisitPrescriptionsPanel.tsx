'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';

import { CLINIC_INSURANCE_TEXT as TEXT } from '../constants/clinic-insurance-text';
import type { Prescription } from '../hooks/types';
import { useVisitPrescriptions } from '../hooks/usePrescriptions';

import { Hint } from './insurance-ui';
import { PrescriptionActions } from './PrescriptionActions';
import { PrescriptionForm } from './PrescriptionForm';
import { PrescriptionView } from './PrescriptionView';

/** Electronic prescriptions written in this visit (28.14). */
export function VisitPrescriptionsPanel({ visitId }: { visitId: string }) {
  const page = useVisitPrescriptions(visitId);
  const [editing, setEditing] = useState<Prescription | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Prescription | null>(null);
  const canWrite = page.isDoctor;
  const canChange = page.isDoctor || page.isManager;

  if (page.isLoading) {
    return (
      <Panel title={TEXT.PRESCRIPTIONS}>
        <LoadingRows />
      </Panel>
    );
  }
  if (page.isHidden || !page.contactId) {
    return (
      <Panel title={TEXT.PRESCRIPTIONS}>
        <Hint>{TEXT.PRESCRIPTIONS_HIDDEN}</Hint>
      </Panel>
    );
  }

  return (
    <Panel title={TEXT.PRESCRIPTIONS}>
      <div className="flex flex-col gap-3">
        {editing ? (
          <PrescriptionForm
            visitId={visitId}
            contactId={page.contactId}
            prescription={editing === 'new' ? null : editing}
            lastDoctorCode={page.prescriptions[0]?.doctorCode ?? ''}
            save={page.save}
            onDone={() => setEditing(null)}
          />
        ) : null}
        {!editing && canWrite ? (
          <div>
            <Button onClick={() => setEditing('new')}>
              {TEXT.NEW_PRESCRIPTION}
            </Button>
          </div>
        ) : null}
        {!canWrite ? <Hint>{TEXT.ONLY_DOCTOR}</Hint> : null}
        {page.prescriptions.length === 0 ? (
          <EmptyState text={TEXT.PRESCRIPTIONS_EMPTY} />
        ) : null}
        <ul className="divide-y divide-line">
          {page.prescriptions.map(prescription => (
            <li key={prescription.id} className="flex flex-col gap-2 py-3">
              <PrescriptionView prescription={prescription} />
              {canChange && prescription.status !== 'registered' ? (
                <PrescriptionActions
                  prescription={prescription}
                  page={page}
                  onEdit={() => setEditing(prescription)}
                  onDelete={() => setDeleting(prescription)}
                />
              ) : null}
            </li>
          ))}
        </ul>
      </div>
      <ConfirmModal
        isOpen={Boolean(deleting)}
        title={TEXT.DELETE}
        message={TEXT.DELETE_CONFIRM}
        confirmLabel={TEXT.DELETE}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting && page.remove.run(deleting.id, () => setDeleting(null))
        }
      />
    </Panel>
  );
}
