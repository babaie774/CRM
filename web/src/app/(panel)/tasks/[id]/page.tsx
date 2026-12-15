import { RecordHistoryPanel } from '@/feature/audit/ui/RecordHistoryPanel';
import { AttachmentsPanel } from '@/feature/attachments/ui/AttachmentsPanel';
import { TaskDetailPage } from '@/feature/tasks/ui/TaskDetailPage';

export default async function TaskRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <TaskDetailPage
      id={id}
      aside={
        <>
          <AttachmentsPanel relatedType="task" relatedId={id} />
          <RecordHistoryPanel entityType="task" entityId={id} />
        </>
      }
    />
  );
}
