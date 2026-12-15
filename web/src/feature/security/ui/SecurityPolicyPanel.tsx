'use client';

import { useState, type FormEvent } from 'react';

import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { formatNumber } from '@/shared/utils/format';

import { SECURITY_TEXT as TEXT } from '../constants/security-text';
import type { SecurityPolicy } from '../hooks/types';
import type { SecuritySettingsState } from '../hooks/useSecuritySettings';

const toDays = (value: string): number | null =>
  value.trim() ? Number(value) : null;

export function SecurityPolicyPanel({
  policy,
  canEdit,
  save,
}: {
  policy: SecurityPolicy;
  canEdit: boolean;
  save: SecuritySettingsState['savePolicy'];
}) {
  const [requireManagers, setRequireManagers] = useState(
    policy.requireTwoFactorForManagers
  );
  const [auditDays, setAuditDays] = useState(
    policy.auditKeepDays?.toString() ?? ''
  );
  const [messageDays, setMessageDays] = useState(
    policy.messageKeepDays?.toString() ?? ''
  );
  const range = TEXT.KEEP_RANGE(
    formatNumber(policy.keepDaysMin),
    formatNumber(policy.keepDaysMax)
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.run({
      requireTwoFactorForManagers: requireManagers,
      auditKeepDays: toDays(auditDays),
      messageKeepDays: toDays(messageDays),
    });
  };

  return (
    <Panel title={TEXT.POLICY}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <p className="text-sm text-muted">{TEXT.POLICY_HINT}</p>
        <fieldset disabled={!canEdit} className="flex flex-col gap-3">
          <CheckboxField
            label={TEXT.REQUIRE_MANAGERS}
            checked={requireManagers}
            onChange={setRequireManagers}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.AUDIT_KEEP}
              hint={range}
              type="number"
              min={policy.keepDaysMin}
              max={policy.keepDaysMax}
              value={auditDays}
              onChange={event => setAuditDays(event.target.value)}
            />
            <TextField
              label={TEXT.MESSAGE_KEEP}
              hint={range}
              type="number"
              min={policy.keepDaysMin}
              max={policy.keepDaysMax}
              value={messageDays}
              onChange={event => setMessageDays(event.target.value)}
            />
          </div>
        </fieldset>
        <div className="rounded-md bg-page p-3 text-sm">
          <p className="font-bold">{TEXT.FIXED_RULES}</p>
          <p>{TEXT.TRASH_KEEP(formatNumber(policy.trashKeepDays))}</p>
          <p>{TEXT.BACKUP_KEEP(formatNumber(policy.backupKeepDays))}</p>
        </div>
        {canEdit ? (
          <FormFooter
            label={TEXT.SAVE}
            isSaving={save.isBusy}
            error={save.error}
          />
        ) : (
          <p className="text-xs text-muted">{TEXT.ONLY_OWNER}</p>
        )}
      </form>
    </Panel>
  );
}
