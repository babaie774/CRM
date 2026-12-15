import { PortalCustomPage } from '@/feature/portal-pages/ui/PortalCustomPage';

export default async function PortalCustomPageRoute({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  return (
    <main className="min-h-screen bg-page p-4">
      <div className="mx-auto w-full max-w-3xl">
        <PortalCustomPage pageKey={key} />
      </div>
    </main>
  );
}
