import { TypeEditPage } from '@/feature/extensibility/ui/TypeSettingsPage';

export default async function RecordTypeRoute({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  return <TypeEditPage typeKey={key} />;
}
