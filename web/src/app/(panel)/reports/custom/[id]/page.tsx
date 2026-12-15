import { ReportRunPage } from '@/feature/report-builder/ui/ReportRunPage';

export default async function ReportRunRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReportRunPage id={id} />;
}
