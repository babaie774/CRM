import { Chip } from '@/shared/components/base/Chip';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  INSURER_LABELS,
  PRESCRIPTION_LABELS,
  PRESCRIPTION_TONES,
  CLINIC_INSURANCE_TEXT as TEXT,
} from '../constants/clinic-insurance-text';
import type { Prescription } from '../hooks/types';

/** The lines and state of one prescription, read-only. */
export function PrescriptionView({
  prescription,
}: {
  prescription: Prescription;
}) {
  const head = [
    formatDateTime(prescription.createdAt),
    INSURER_LABELS[prescription.insurer],
    prescription.doctorName ? TEXT.BY_DOCTOR(prescription.doctorName) : null,
    prescription.isManual ? TEXT.MANUAL_TAG : null,
  ].filter(Boolean);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Chip
          label={PRESCRIPTION_LABELS[prescription.status]}
          tone={PRESCRIPTION_TONES[prescription.status]}
        />
        <span className="text-xs text-muted">
          {head.join(COMMON_TEXT.LIST_SEPARATOR)}
        </span>
      </div>
      <ol className="list-decimal ps-5 text-sm">
        {prescription.items.map((item, index) => (
          <li key={`${item.name}-${index}`}>
            {[
              item.name,
              item.dose,
              `${TEXT.QUANTITY} ${formatNumber(item.quantity)}`,
              item.instructions,
            ]
              .filter(Boolean)
              .join(COMMON_TEXT.LIST_SEPARATOR)}
          </li>
        ))}
      </ol>
      {prescription.trackingCode ? (
        <p className="text-sm">{TEXT.TRACKING(prescription.trackingCode)}</p>
      ) : null}
      {prescription.error ? (
        <p className="text-sm text-danger">{prescription.error}</p>
      ) : null}
    </div>
  );
}
