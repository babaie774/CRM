import { Suspense } from 'react';

import { CampaignList } from '@/feature/campaigns/ui/CampaignList';

export default function CampaignsPage() {
  return (
    <Suspense>
      <CampaignList />
    </Suspense>
  );
}
