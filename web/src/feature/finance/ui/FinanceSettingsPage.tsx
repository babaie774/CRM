'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { FINANCE_TEXT as TEXT } from '../constants/finance-text';
import { useFinanceSettings } from '../hooks/useFinanceSettings';

import { Hint } from './finance-ui';
import { FinanceSettingsForm } from './FinanceSettingsForm';

/** Seller details, online payment and tax filing (18.09, 18.16, 18.18). */
export function FinanceSettingsPage() {
  const page = useFinanceSettings();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.SETTINGS_TITLE} />
      <Hint>{TEXT.SETTINGS_HINT}</Hint>
      {!page.canEdit ? <Hint>{TEXT.SETTINGS_READ_ONLY}</Hint> : null}
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.settings ? (
        <FinanceSettingsForm
          initial={page.settings}
          canEdit={page.canEdit}
          isSaved={page.isSaved}
          save={page.save}
        />
      ) : null}
    </div>
  );
}
