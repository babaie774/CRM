import { DocPrint } from '@/feature/doc-templates/ui/DocPrint';

export default async function DocPrintRoute({
  params,
}: {
  params: Promise<{ templateId: string; recordId: string }>;
}) {
  const { templateId, recordId } = await params;
  return <DocPrint templateId={templateId} recordId={recordId} />;
}
