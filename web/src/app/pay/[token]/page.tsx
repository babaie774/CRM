import { PayInvoiceView } from '@/feature/billing-pay/ui/PayInvoiceView';

export default async function PayInvoicePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <PayInvoiceView token={token} />;
}
