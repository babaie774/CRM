'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { DataTable } from '@/shared/components/base/DataTable';
import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  TABLE_COUNT,
  TRANSFER_TEXT as TEXT,
  TYPE_SLUG,
  USERS_OF,
} from '../constants/org-transfer-text';
import type { ImportPreview } from '../hooks/types';
import type { OrgTransferState } from '../hooks/useOrgTransfer';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-sm font-bold">{value}</dd>
    </div>
  );
}

export function PreviewPanel({
  preview,
  apply,
  onCancel,
}: {
  preview: ImportPreview;
  apply: OrgTransferState['apply'];
  onCancel: () => void;
}) {
  const [slug, setSlug] = useState('');
  const [password, setPassword] = useState('');
  const [isSure, setIsSure] = useState(false);
  const canSubmit =
    preview.canApply &&
    isSure &&
    slug === preview.targetSlug &&
    password !== '';
  const rows = preview.tables.filter(
    table => table.incoming > 0 || table.current > 0
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) apply.run(password, slug);
  };

  return (
    <Panel title={TEXT.PREVIEW}>
      <div className="flex flex-col gap-4">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Fact
            label={TEXT.SOURCE}
            value={`${preview.sourceName} (${preview.sourceSlug})`}
          />
          <Fact
            label={TEXT.EXPORTED_AT}
            value={formatDateTime(preview.exportedAt)}
          />
          <Fact label={TEXT.FILES} value={formatNumber(preview.files)} />
          <Fact
            label={TEXT.USERS}
            value={USERS_OF(
              formatNumber(preview.activeUsers),
              formatNumber(preview.maxUsers)
            )}
          />
        </dl>
        {!preview.canApply ? (
          <p role="alert" className="text-sm text-danger">
            {TEXT.CANNOT_APPLY}
          </p>
        ) : null}
        <details className="rounded-md border border-line">
          <summary className="flex min-h-9 cursor-pointer items-center px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-accent">
            {TABLE_COUNT(formatNumber(rows.length))}
          </summary>
          <DataTable
            caption={TEXT.PREVIEW}
            heads={[TEXT.TABLE, TEXT.INCOMING, TEXT.CURRENT]}
            rows={rows.map(table => ({
              key: table.table,
              cells: [
                <span key="t" dir="ltr">
                  {table.table}
                </span>,
                table.isIgnored ? TEXT.IGNORED : formatNumber(table.incoming),
                formatNumber(table.current),
              ],
            }))}
          />
        </details>
        <form
          className="flex flex-col gap-3 border-t border-line pt-4"
          onSubmit={submit}
        >
          <h3 className="text-sm font-bold">{TEXT.CONFIRM_TITLE}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.CONFIRM_SLUG}
              hint={TYPE_SLUG(preview.targetSlug)}
              dir="ltr"
              autoComplete="off"
              value={slug}
              onChange={event => setSlug(event.target.value)}
            />
            <TextField
              label={TEXT.PASSWORD}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
            />
          </div>
          <CheckboxField
            label={TEXT.CONFIRM_CHECK}
            checked={isSure}
            onChange={setIsSure}
          />
          {apply.error ? (
            <p role="alert" className="text-sm text-danger">
              {apply.error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              variant="danger"
              disabled={!canSubmit}
              isBusy={apply.isBusy}
            >
              {TEXT.APPLY}
            </Button>
            <Button variant="secondary" onClick={onCancel}>
              {TEXT.CANCEL}
            </Button>
          </div>
        </form>
      </div>
    </Panel>
  );
}
