import { PrintMenuPanel } from '@/feature/doc-templates/ui/PrintMenuPanel';
import { ContractDetail } from '@/feature/finance/ui/ContractDetail';

export default async function ContractRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ContractDetail
      id={id}
      aside={<PrintMenuPanel kind="contract" recordId={id} />}
    />
  );
}
