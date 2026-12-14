import { CaseDetailPage } from '@/feature/education/ui/CaseDetailPage';

export default async function EducationCaseRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CaseDetailPage id={id} />;
}
