import { ServiceJobPage } from '@/feature/services/ui/ServiceJobPage';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ServiceJobPage id={id} />;
}
