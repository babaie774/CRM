'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';

import { INTEGRATIONS_TEXT } from '../constants/integrations-text';

import { ApiKeysPanel } from './ApiKeysPanel';
import { WebhooksPanel } from './WebhooksPanel';

export function IntegrationsPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={INTEGRATIONS_TEXT.TITLE} />
      <ApiKeysPanel />
      <WebhooksPanel />
    </div>
  );
}
