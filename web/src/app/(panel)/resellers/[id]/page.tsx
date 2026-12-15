import { ResellerDetail } from '@/feature/resellers/ui/ResellerDetail';

export default async function ResellerRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ResellerDetail id={id} />;
}
