'use client';

import { useState, type FormEvent } from 'react';

import { CheckboxField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import {
  CATEGORY_LABELS,
  NOTIFICATIONS_TEXT as TEXT,
} from '../constants/notifications-text';
import {
  useNotificationSettings,
  type NotificationCategory,
  type NotificationSettings,
  type NotificationSettingsState,
} from '../hooks/useNotifications';

function MuteForm({
  settings,
  save,
}: {
  settings: NotificationSettings;
  save: NotificationSettingsState['save'];
}) {
  const [muted, setMuted] = useState<NotificationCategory[]>(
    settings.mutedCategories
  );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.run(muted);
  };
  return (
    <Panel title={TEXT.SETTINGS_TITLE}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <p className="text-sm text-muted">{TEXT.SETTINGS_HINT}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {settings.categories.map(category => {
            const isEssential = settings.essentialCategories.includes(category);
            return (
              <li key={category}>
                {isEssential ? (
                  <p className="flex min-h-6 items-center gap-2 text-sm">
                    <span className="font-bold">
                      {CATEGORY_LABELS[category]}
                    </span>
                    <span className="text-xs text-muted">{TEXT.ESSENTIAL}</span>
                  </p>
                ) : (
                  <CheckboxField
                    label={CATEGORY_LABELS[category]}
                    checked={!muted.includes(category)}
                    onChange={isOn =>
                      setMuted(current =>
                        isOn
                          ? current.filter(item => item !== category)
                          : [...current, category]
                      )
                    }
                  />
                )}
              </li>
            );
          })}
        </ul>
        <FormFooter
          label={TEXT.SAVE}
          isSaving={save.isBusy}
          error={save.error}
        />
      </form>
    </Panel>
  );
}

/** Each user mutes the kinds of notices they do not need (15.06). */
export function NotificationSettingsPage() {
  const state = useNotificationSettings();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.SETTINGS} />
      {state.isLoading ? <LoadingRows /> : null}
      {state.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {state.settings ? (
        <MuteForm
          key={state.settings.mutedCategories.join()}
          settings={state.settings}
          save={state.save}
        />
      ) : null}
    </div>
  );
}
