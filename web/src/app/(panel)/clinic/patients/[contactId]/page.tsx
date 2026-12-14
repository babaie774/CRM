import { CoveragePanel } from '@/feature/clinic-insurance/ui/CoveragePanel';
import { PatientPrescriptionsPanel } from '@/feature/clinic-insurance/ui/PatientPrescriptionsPanel';
import { PatientFilePage } from '@/feature/clinic/ui/PatientFilePage';

export default async function ClinicPatientRoute({
  params,
}: {
  params: Promise<{ contactId: string }>;
}) {
  const { contactId } = await params;
  return (
    <PatientFilePage
      contactId={contactId}
      aside={
        <>
          <CoveragePanel contactId={contactId} />
          <PatientPrescriptionsPanel contactId={contactId} />
        </>
      }
    />
  );
}
