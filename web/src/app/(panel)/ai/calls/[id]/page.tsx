import { CallAiPage } from '@/feature/ai/ui/CallAiPage';

export default async function CallAiRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CallAiPage callId={id} />;
}
