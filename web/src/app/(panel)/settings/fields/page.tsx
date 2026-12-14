import { Suspense } from 'react';

import { CustomFieldSettings } from '@/feature/custom-fields/ui/CustomFieldSettings';

export default function CustomFieldsPage() {
  return (
    <Suspense>
      <CustomFieldSettings />
    </Suspense>
  );
}
