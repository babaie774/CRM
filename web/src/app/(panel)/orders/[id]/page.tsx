import { AttachmentsPanel } from '@/feature/attachments/ui/AttachmentsPanel';
import { CustomFieldsPanel } from '@/feature/custom-fields/ui/CustomFieldsPanel';
import { OrderDetail } from '@/feature/orders/ui/OrderDetail';

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <OrderDetail
      id={id}
      aside={
        <>
          <CustomFieldsPanel entityType="order" entityId={id} />
          <AttachmentsPanel relatedType="order" relatedId={id} />
        </>
      }
    />
  );
}
