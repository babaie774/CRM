import { GroupSessionPage } from '@/feature/services/ui/GroupSessionPage';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <GroupSessionPage id={id} />;
}
