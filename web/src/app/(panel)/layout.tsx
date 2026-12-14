import type { ReactNode } from 'react';

import { PanelShell } from '@/feature/panel-shell/ui/PanelShell';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <PanelShell>{children}</PanelShell>;
}
