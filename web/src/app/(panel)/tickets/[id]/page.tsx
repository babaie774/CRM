import { TicketDetail } from '@/feature/tickets/ui/TicketDetail';

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketDetail id={id} />;
}
