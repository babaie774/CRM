import { PublicSurveyPage } from '@/feature/survey/ui/PublicSurveyPage';

export default async function SurveyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <PublicSurveyPage token={token} />;
}
