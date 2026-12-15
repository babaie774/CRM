import { ReportEditor } from '@/feature/report-builder/ui/ReportEditor';

export default async function EditReportRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReportEditor id={id} />;
}
