import { PayLinkView } from '@/feature/invoice-pay/ui/PayLinkView';

export default async function InvoicePayPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <PayLinkView token={token} />;
}
