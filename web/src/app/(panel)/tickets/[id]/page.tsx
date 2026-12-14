import { AttachmentsPanel } from '@/feature/attachments/ui/AttachmentsPanel';
import { CustomFieldsPanel } from '@/feature/custom-fields/ui/CustomFieldsPanel';
import { TicketDetail } from '@/feature/tickets/ui/TicketDetail';

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <TicketDetail
      id={id}
      aside={
        <>
          <CustomFieldsPanel entityType="ticket" entityId={id} />
          <AttachmentsPanel relatedType="ticket" relatedId={id} />
        </>
      }
    />
  );
}
