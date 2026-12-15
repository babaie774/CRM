import { DeskThreadPage } from '@/feature/vendor/ui/DeskThreadPage';

export default async function DeskThreadRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DeskThreadPage id={id} />;
}
