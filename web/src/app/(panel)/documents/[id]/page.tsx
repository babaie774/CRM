import { DocumentRequestPage } from '@/feature/services/ui/DocumentRequestPage';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DocumentRequestPage id={id} />;
}
