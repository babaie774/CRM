import { Suspense } from 'react';

import { CasesPage } from '@/feature/education/ui/CasesPage';

export default function EducationCasesRoute() {
  return (
    <Suspense>
      <CasesPage />
    </Suspense>
  );
}
