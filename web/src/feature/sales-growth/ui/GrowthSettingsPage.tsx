'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { SETTINGS_TEXT as TEXT } from '../constants/sales-growth-text';
import { useGrowthSettings } from '../hooks/useGrowthSettings';

import { GrowthSettingsForm } from './GrowthSettingsForm';

export function GrowthSettingsPage() {
  const page = useGrowthSettings();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.settings ? (
        <GrowthSettingsForm
          initial={page.settings}
          isSaving={page.isSaving}
          isSaved={page.isSaved}
          error={page.saveError}
          onSubmit={page.save}
        />
      ) : null}
    </div>
  );
}
