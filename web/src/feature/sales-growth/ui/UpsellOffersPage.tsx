'use client';

import { SelectField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import {
  UPSELL_STATUS_LABELS,
  UPSELL_TEXT as TEXT,
} from '../constants/upsell-text';
import type { UpsellOfferStatus } from '../hooks/types';
import { useUpsellOffersPage } from '../hooks/useUpsell';

import { UpsellOfferCard } from './UpsellOfferCard';

const PAGE_LIMIT = 30;

/** Offers to follow up after a purchase (25.07). */
export function UpsellOffersPage() {
  const page = useUpsellOffersPage();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {page.isManager ? (
          <SelectField
            label={TEXT.OWNER}
            value={page.scope}
            onChange={event =>
              page.setScope(event.target.value as 'mine' | 'all')
            }
            options={[
              { value: 'mine', label: TEXT.MINE },
              { value: 'all', label: TEXT.ALL },
            ]}
          />
        ) : null}
        <SelectField
          label={TEXT.STATUS}
          value={page.status}
          placeholder={TEXT.ANY}
          onChange={event =>
            page.setStatus(event.target.value as UpsellOfferStatus | '')
          }
          options={Object.entries(UPSELL_STATUS_LABELS).map(
            ([value, label]) => ({ value, label })
          )}
        />
      </div>
      {page.close.error ? <ErrorNote text={page.close.error} /> : null}
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.offers.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      <ul className="flex flex-col gap-3">
        {page.offers.map(offer => (
          <UpsellOfferCard key={offer.id} offer={offer} close={page.close} />
        ))}
      </ul>
      <Pagination
        page={page.page}
        limit={PAGE_LIMIT}
        total={page.total}
        onChange={page.setPage}
      />
    </div>
  );
}
