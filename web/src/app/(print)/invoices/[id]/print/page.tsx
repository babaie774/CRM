import { InvoicePrint } from '@/feature/finance/ui/InvoicePrint';

export default async function InvoicePrintRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InvoicePrint id={id} />;
}
