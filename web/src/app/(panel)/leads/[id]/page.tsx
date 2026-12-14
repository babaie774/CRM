import { LeadDetail } from '@/feature/leads/ui/LeadDetail';

export default async function LeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LeadDetail id={id} />;
}
