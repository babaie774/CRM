import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { PACKAGE_LABELS } from '@/shared/constants/subscription-labels';
import { formatDate } from '@/shared/utils/format';

import { LICENSE_TEXT as TEXT } from '../constants/installation-text';
import type { ModuleActivation } from '../hooks/types';

export function ActivationList({ items }: { items: ModuleActivation[] }) {
  return (
    <Panel title={TEXT.ACTIVATIONS}>
      {items.length === 0 ? (
        <EmptyState text={TEXT.NO_ACTIVATIONS} />
      ) : (
        <DataTable
          caption={TEXT.ACTIVATIONS}
          heads={[TEXT.MODULE, TEXT.EXPIRES, TEXT.UPLOADED_AT, TEXT.STATUS]}
          rows={items.map(item => ({
            key: item.id,
            cells: [
              PACKAGE_LABELS[item.module],
              item.expiresAt ? formatDate(item.expiresAt) : TEXT.NO_END,
              formatDate(item.uploadedAt),
              <Chip
                key="s"
                tone={item.isExpired ? 'bad' : 'good'}
                label={item.isExpired ? TEXT.EXPIRED : TEXT.ACTIVE}
              />,
            ],
          }))}
        />
      )}
    </Panel>
  );
}
