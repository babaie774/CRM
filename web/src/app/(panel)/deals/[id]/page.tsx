import { RecordHistoryPanel } from '@/feature/audit/ui/RecordHistoryPanel';
import { AttachmentsPanel } from '@/feature/attachments/ui/AttachmentsPanel';
import { CustomFieldsPanel } from '@/feature/custom-fields/ui/CustomFieldsPanel';
import { DealDetailPage } from '@/feature/deal-list/ui/DealDetailPage';

export default async function DealRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <DealDetailPage
      id={id}
      aside={
        <>
          <CustomFieldsPanel entityType="deal" entityId={id} />
          <AttachmentsPanel relatedType="deal" relatedId={id} />
          <RecordHistoryPanel entityType="deal" entityId={id} />
        </>
      }
    />
  );
}
