import { PrintMenuPanel } from '@/feature/doc-templates/ui/PrintMenuPanel';
import { InvoiceFinancePanel } from '@/feature/finance/ui/InvoiceFinancePanel';
import { InvoiceDetail } from '@/feature/invoices/ui/InvoiceDetail';

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <InvoiceDetail
      id={id}
      aside={
        <>
          <InvoiceFinancePanel invoiceId={id} />
          <PrintMenuPanel kind="invoice" recordId={id} />
        </>
      }
    />
  );
}
