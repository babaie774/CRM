'use client';

import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';

import { CLINIC_INSURANCE_TEXT as TEXT } from '../constants/clinic-insurance-text';
import { usePatientPrescriptions } from '../hooks/usePrescriptions';

import { Hint } from './insurance-ui';
import { PrescriptionView } from './PrescriptionView';

/** All prescriptions of a patient, newest first (28.14). */
export function PatientPrescriptionsPanel({
  contactId,
}: {
  contactId: string;
}) {
  const page = usePatientPrescriptions(contactId);
  return (
    <Panel title={TEXT.PRESCRIPTIONS}>
      {page.isLoading ? <LoadingRows /> : null}
      {page.isHidden ? <Hint>{TEXT.PRESCRIPTIONS_HIDDEN}</Hint> : null}
      {!page.isLoading && !page.isHidden && page.prescriptions.length === 0 ? (
        <EmptyState text={TEXT.PRESCRIPTIONS_EMPTY} />
      ) : null}
      <ul className="divide-y divide-line">
        {page.prescriptions.map(prescription => (
          <li key={prescription.id} className="py-3">
            <PrescriptionView prescription={prescription} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
