import { StudentRecordPage } from '@/feature/education/ui/StudentRecordPage';

export default async function StudentRecordRoute({
  params,
}: {
  params: Promise<{ contactId: string }>;
}) {
  const { contactId } = await params;
  return <StudentRecordPage contactId={contactId} />;
}
