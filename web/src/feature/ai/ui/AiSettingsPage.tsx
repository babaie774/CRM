'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { AI_TEXT as TEXT } from '../constants/ai-text';
import { useAiSettings } from '../hooks/useAiSettings';

import { Hint } from './ai-ui';
import { AiSettingsForm } from './AiSettingsForm';

export function AiSettingsPage() {
  const page = useAiSettings();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.SETTINGS_TITLE} />
      <Hint>{TEXT.SETTINGS_HINT}</Hint>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.settings ? (
        <AiSettingsForm
          initial={page.settings}
          isSaved={page.isSaved}
          save={page.save}
        />
      ) : null}
    </div>
  );
}
