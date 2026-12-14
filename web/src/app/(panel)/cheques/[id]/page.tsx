import { ChequeDetail } from '@/feature/cheques/ui/ChequeDetail';

export default async function ChequeRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChequeDetail id={id} />;
}
