import type { ReactNode } from 'react';

import { PanelShell } from '@/feature/panel-shell/ui/PanelShell';
import { GlobalSearch } from '@/feature/search/ui/GlobalSearch';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <PanelShell search={<GlobalSearch />}>{children}</PanelShell>;
}
