import { Suspense } from 'react';

import { PipelineBoard } from '@/feature/pipeline/ui/PipelineBoard';

export default function PipelinePage() {
  return (
    <Suspense>
      <PipelineBoard />
    </Suspense>
  );
}
