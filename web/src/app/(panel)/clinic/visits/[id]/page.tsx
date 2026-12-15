import { VisitCoveragePanel } from '@/feature/clinic-insurance/ui/VisitCoveragePanel';
import { VisitPrescriptionsPanel } from '@/feature/clinic-insurance/ui/VisitPrescriptionsPanel';
import { VisitPage } from '@/feature/clinic/ui/VisitPage';

export default async function ClinicVisitRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <VisitPage
      id={id}
      main={<VisitPrescriptionsPanel visitId={id} />}
      aside={<VisitCoveragePanel visitId={id} />}
    />
  );
}
