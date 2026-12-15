import { InsuranceLinkPanel } from '@/feature/clinic-insurance/ui/InsuranceLinkPanel';
import { ClinicSettingsPage } from '@/feature/clinic/ui/ClinicSettingsPage';

export default function ClinicSettingsRoute() {
  return <ClinicSettingsPage extra={<InsuranceLinkPanel />} />;
}
