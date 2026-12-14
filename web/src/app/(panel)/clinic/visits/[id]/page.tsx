import { VisitPage } from '@/feature/clinic/ui/VisitPage';

export default async function ClinicVisitRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VisitPage id={id} />;
}
