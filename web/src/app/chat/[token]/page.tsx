import { WebChatView } from '@/feature/web-chat/ui/WebChatView';

export default async function WebChatPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <WebChatView token={token} />;
}
