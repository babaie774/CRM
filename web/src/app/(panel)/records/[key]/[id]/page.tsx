import { RecordDetailPage } from '@/feature/extensibility/ui/RecordDetailPage';

export default async function RecordRoute({
  params,
}: {
  params: Promise<{ key: string; id: string }>;
}) {
  const { key, id } = await params;
  return <RecordDetailPage typeKey={key} id={id} />;
}
