import { DASHBOARD_TITLE } from '../constants/dashboard-text';

import { ServiceStatus } from './ServiceStatus';

export function DashboardHome() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-ink">{DASHBOARD_TITLE}</h1>
      <ServiceStatus />
    </div>
  );
}
