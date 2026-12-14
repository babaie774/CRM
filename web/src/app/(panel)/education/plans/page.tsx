import { Suspense } from 'react';

import { PlansPage } from '@/feature/education/ui/PlansPage';

export default function StudyPlansRoute() {
  return (
    <Suspense>
      <PlansPage />
    </Suspense>
  );
}
