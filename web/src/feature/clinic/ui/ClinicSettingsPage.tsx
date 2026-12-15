'use client';

import { type ReactNode, useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { CLINIC_TEXT as TEXT } from '../constants/clinic-text';
import type { ClinicServiceItem } from '../hooks/types';
import { useClinicSettings } from '../hooks/useClinicSettings';

import { ClinicSettingsForm } from './ClinicSettingsForm';
import { money } from './clinic-ui';
import { MembersPanel } from './MembersPanel';
import { ServiceForm } from './ServiceForm';

export function ClinicSettingsPage({ extra }: { extra?: ReactNode }) {
  const page = useClinicSettings();
  const [editing, setEditing] = useState<ClinicServiceItem | 'new' | null>(
    null
  );
  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !page.settings) {
    return <ErrorNote text={TEXT.QUEUE_ERROR} />;
  }
  const service = editing === 'new' ? null : editing;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.SETTINGS_TITLE} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={TEXT.SETTINGS_PANEL}>
          <ClinicSettingsForm
            settings={page.settings}
            isReadOnly={!page.isManager}
            isSaving={page.saveSettings.isBusy}
            error={page.saveSettings.error}
            onSubmit={page.saveSettings.run}
          />
        </Panel>
        <MembersPanel
          members={page.members}
          users={page.users}
          isManager={page.isManager}
          save={page.saveMember}
          remove={page.removeMember}
        />
      </div>
      <Panel title={TEXT.SERVICES}>
        <div className="flex flex-col gap-3">
          {page.isManager ? (
            <div>
              <Button onClick={() => setEditing('new')}>
                {TEXT.NEW_SERVICE}
              </Button>
            </div>
          ) : null}
          {page.services.length === 0 ? (
            <EmptyState text={TEXT.NO_SERVICES} />
          ) : (
            <DataTable
              caption={TEXT.SERVICES}
              heads={[
                TEXT.NAME,
                TEXT.DURATION,
                TEXT.PRICE,
                TEXT.DEPOSIT,
                TEXT.FORM_FIELDS,
                TEXT.STATUS,
                TEXT.ACTIONS,
              ]}
              rows={page.services.map(row => ({
                key: row.id,
                cells: [
                  <span key="name" className="flex flex-col">
                    <strong>{row.name}</strong>
                    <span className="text-xs text-muted">
                      {row.department ?? TEXT.NO_VALUE}
                    </span>
                  </span>,
                  TEXT.MINUTES(formatNumber(row.durationMinutes)),
                  money(row.price),
                  money(row.depositAmount),
                  formatNumber(row.formFields.length),
                  <Chip
                    key="active"
                    label={row.isActive ? TEXT.IS_ACTIVE : TEXT.INACTIVE}
                    tone={row.isActive ? 'good' : 'neutral'}
                  />,
                  page.isManager ? (
                    <Button
                      key="edit"
                      variant="ghost"
                      onClick={() => setEditing(row)}
                    >
                      {TEXT.EDIT}
                    </Button>
                  ) : null,
                ],
              }))}
            />
          )}
        </div>
      </Panel>
      {extra}
      <Modal
        title={service ? service.name : TEXT.NEW_SERVICE}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing !== null ? (
          <ServiceForm
            key={service?.id ?? 'new'}
            service={service}
            isSaving={page.saveService.isBusy}
            error={page.saveService.error}
            onSubmit={input =>
              page.saveService.run(input, () => setEditing(null))
            }
          />
        ) : null}
      </Modal>
    </div>
  );
}
