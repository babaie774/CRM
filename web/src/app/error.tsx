'use client';

import { PageErrorView } from '@/feature/monitoring/ui/PageErrorView';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <PageErrorView error={error} onRetry={reset} />;
}
