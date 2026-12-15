'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_TONES,
} from '@/shared/constants/subscription-labels';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import { VENDOR_TEXT as TEXT } from '../constants/vendor-text';
import type { SupportAccess } from '../hooks/types';
import { useVendorSupport } from '../hooks/useVendorSupport';

import { ErrorLine, Note, tableShellClass } from './vendor-ui';

type Page = ReturnType<typeof useVendorSupport>;

type Row = SupportAccess & { canEnter: boolean };

const cellsOf = (row: Row, page: Page) => [
  row.tenantName ?? TEXT.NO_VALUE,
  row.reason,
  <Chip
    key="status"
    label={SUPPORT_STATUS_LABELS[row.status]}
    tone={SUPPORT_STATUS_TONES[row.status]}
  />,
  formatDateTime(row.expiresAt),
  formatNumber(row.entryCount),
  row.canEnter ? (
    <Button
      key="enter"
      isBusy={page.enter.isBusy}
      onClick={() => page.enter.run(row.id)}
    >
      {TEXT.ENTER}
    </Button>
  ) : (
    TEXT.NO_VALUE
  ),
];

/** The staff side of support access: my requests and entry (29.06). */
export function VendorSupportPage() {
  const page = useVendorSupport();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.SUPPORT} />
      <Note>{TEXT.SUPPORT_HINT}</Note>
      <ErrorLine text={page.enter.error} />
      <div className={tableShellClass}>
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && !page.hasError && page.rows.length === 0 ? (
          <EmptyState text={TEXT.SUPPORT_EMPTY} />
        ) : null}
        {page.rows.length > 0 ? (
          <DataTable
            caption={TEXT.SUPPORT}
            heads={[
              TEXT.CUSTOMER,
              TEXT.REASON,
              TEXT.STATUS,
              TEXT.EXPIRES,
              TEXT.ENTRIES,
              TEXT.ACTIONS,
            ]}
            rows={page.rows.map(row => ({
              key: row.id,
              cells: cellsOf(row, page),
            }))}
          />
        ) : null}
      </div>
      <Pagination
        page={page.page}
        limit={page.limit}
        total={page.total}
        onChange={page.setPage}
      />
    </div>
  );
}
