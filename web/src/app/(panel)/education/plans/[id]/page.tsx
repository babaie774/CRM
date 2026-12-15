import { PlanEditorPage } from '@/feature/education/ui/PlanEditorPage';

export default async function StudyPlanRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PlanEditorPage id={id} />;
}
