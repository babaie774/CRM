'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { UPSELL_TEXT as TEXT } from '../constants/upsell-text';
import { useUpsellRulesPage } from '../hooks/useUpsell';

import { UpsellRuleForm } from './UpsellRuleForm';

const NEW = 'new';

/** Rules that turn a paid invoice into a follow-up offer (25.07). */
export function UpsellRulesPage() {
  const page = useUpsellRulesPage();
  const [editing, setEditing] = useState<string | null>(null);
  const rule = page.rules.find(item => item.id === editing);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.RULES_TITLE} />
      <p className="text-sm text-muted">{TEXT.RULES_HINT}</p>
      {page.canEdit && editing === null ? (
        <div>
          <Button onClick={() => setEditing(NEW)}>{TEXT.NEW_RULE}</Button>
        </div>
      ) : null}
      {editing !== null ? (
        <Panel title={rule ? TEXT.EDIT : TEXT.NEW_RULE}>
          <UpsellRuleForm
            key={editing}
            rule={rule}
            productOptions={page.productOptions}
            isSaving={page.save.isBusy}
            error={page.save.error}
            onSubmit={input =>
              page.save.run({ ...input, id: rule?.id }, () => setEditing(null))
            }
          />
          <div className="mt-2">
            <Button variant="secondary" onClick={() => setEditing(null)}>
              {TEXT.CANCEL}
            </Button>
          </div>
        </Panel>
      ) : null}
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.rules.length === 0 ? (
        <EmptyState text={TEXT.NO_RULES} />
      ) : null}
      <ul className="flex flex-col gap-3">
        {page.rules.map(item => (
          <li
            key={item.id}
            className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-medium">{item.name}</h2>
              <Chip
                label={item.isActive ? TEXT.IS_ACTIVE : TEXT.INACTIVE}
                tone={item.isActive ? 'good' : 'neutral'}
              />
            </div>
            <p className="text-sm">
              {TEXT.ARROW(
                item.triggerProductName ?? '—',
                item.offerProductName ?? '—'
              )}
            </p>
            <p className="text-sm text-muted">
              {TEXT.DAYS_AFTER(formatNumber(item.delayDays))}
            </p>
            {item.pitch ? <p className="text-sm">{item.pitch}</p> : null}
            {page.canEdit ? (
              <div>
                <Button
                  variant="secondary"
                  onClick={() => setEditing(item.id)}
                  aria-label={`${TEXT.EDIT} ${item.name}`}
                >
                  {TEXT.EDIT}
                </Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
