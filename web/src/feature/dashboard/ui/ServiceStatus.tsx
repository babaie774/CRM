'use client';

import { Panel } from '@/shared/components/base/Panel';

import {
  SERVICE_STATUS_LOADING,
  SERVICE_STATUS_TITLE,
  SERVICE_STATUS_UP,
} from '../constants/dashboard-text';
import { useServiceStatus } from '../hooks/useServiceStatus';

export function ServiceStatus() {
  const { isPending, isUp, errorMessage } = useServiceStatus();

  return (
    <Panel title={SERVICE_STATUS_TITLE}>
      <p role="status" aria-live="polite" className="text-sm text-ink">
        {isPending && SERVICE_STATUS_LOADING}
        {!isPending && isUp && SERVICE_STATUS_UP}
        {!isPending && !isUp && (
          <span className="text-danger">{errorMessage}</span>
        )}
      </p>
    </Panel>
  );
}
