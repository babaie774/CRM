import { CustomerPage } from '@/feature/vendor/ui/CustomerPage';

export default async function VendorCustomerRoute({
  params,
}: {
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = await params;
  return <CustomerPage tenantId={tenantId} />;
}
