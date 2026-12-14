'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { PACKAGE_LABELS } from '@/shared/constants/subscription-labels';
import { formatNumber } from '@/shared/utils/format';

import { VENDOR_TEXT as TEXT } from '../constants/vendor-text';
import type { SubscriptionPlan } from '../hooks/types';
import { usePlansPage } from '../hooks/usePlansPage';

import { PlanForm } from './PlanForm';
import { Note, tableShellClass } from './vendor-ui';

const cellsOf = (plan: SubscriptionPlan, onEdit: (() => void) | null) => [
  <div key="name" className="flex flex-col">
    <span>{plan.name}</span>
    <span dir="ltr" className="text-xs text-muted">
      {plan.code}
    </span>
  </div>,
  plan.packages
    .map(key => PACKAGE_LABELS[key])
    .join(COMMON_TEXT.LIST_SEPARATOR),
  TEXT.LIMITS_VALUE(
    formatNumber(plan.maxUsers),
    formatNumber(plan.maxStorageMb),
    formatNumber(plan.maxSmsPerMonth)
  ),
  TEXT.PRICES_VALUE(
    formatNumber(plan.monthlyPrice),
    formatNumber(plan.yearlyPrice)
  ),
  formatNumber(plan.trialDays),
  <Chip
    key="state"
    label={plan.isActive ? TEXT.ON_SALE : TEXT.HIDDEN}
    tone={plan.isActive ? 'good' : 'neutral'}
  />,
  onEdit ? (
    <Button key="edit" variant="secondary" onClick={onEdit}>
      {TEXT.EDIT}
    </Button>
  ) : (
    TEXT.NO_VALUE
  ),
];

/** Plans with packages, limits and prices (29.01). Only admins change them. */
export function PlansPage() {
  const page = usePlansPage();
  const editing = page.editing === 'new' ? null : page.editing;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.PLANS}
        actions={
          page.isAdmin ? (
            <Button onClick={() => page.setEditing('new')}>
              {TEXT.NEW_PLAN}
            </Button>
          ) : null
        }
      />
      {page.isAdmin ? null : <Note>{TEXT.ADMIN_ONLY}</Note>}
      <div className={tableShellClass}>
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && !page.hasError && page.plans.length === 0 ? (
          <EmptyState text={TEXT.PLANS_EMPTY} />
        ) : null}
        {page.plans.length > 0 ? (
          <DataTable
            caption={TEXT.PLANS}
            heads={[
              TEXT.PLAN_NAME,
              TEXT.PACKAGES,
              TEXT.LIMITS,
              TEXT.PRICES,
              TEXT.PLAN_TRIAL,
              TEXT.STATUS,
              TEXT.ACTIONS,
            ]}
            rows={page.plans.map(plan => ({
              key: plan.id,
              cells: cellsOf(
                plan,
                page.isAdmin ? () => page.setEditing(plan) : null
              ),
            }))}
          />
        ) : null}
      </div>
      <Modal
        title={editing ? TEXT.EDIT_PLAN : TEXT.NEW_PLAN}
        isOpen={page.editing !== null}
        onClose={() => page.setEditing(null)}
      >
        {page.editing !== null ? (
          <PlanForm
            key={editing?.id ?? 'new'}
            plan={editing}
            isSaving={page.save.isBusy}
            error={page.save.error}
            onSave={input => page.save.run(input, () => page.setEditing(null))}
          />
        ) : null}
      </Modal>
    </div>
  );
}
