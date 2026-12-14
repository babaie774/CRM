import { ContractDetail } from '@/feature/finance/ui/ContractDetail';

export default async function ContractRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ContractDetail id={id} />;
}
