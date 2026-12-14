'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  CLINIC_TEXT as TEXT,
  CONSENT_LEVEL_LABELS,
  toOptions,
} from '../constants/clinic-text';
import type { ClinicServiceItem, Consent, ConsentLevel } from '../hooks/types';

interface ConsentsPanelProps {
  contactId: string;
  consents: Consent[];
  services: ClinicServiceItem[];
  add: MutationState<{
    contactId: string;
    serviceId?: string;
    title?: string;
    body?: string;
    signedByName: string;
    accessLevel: ConsentLevel;
  }>;
}

/** Signed consents keep the exact text and version (28.09). */
export function ConsentsPanel(props: ConsentsPanelProps) {
  const withText = props.services.filter(service => service.consentText);
  const [serviceId, setServiceId] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [signedBy, setSignedBy] = useState('');
  const [level, setLevel] = useState<ConsentLevel>('general');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.add.run(
      {
        contactId: props.contactId,
        serviceId: serviceId || undefined,
        title: serviceId ? undefined : title.trim(),
        body: serviceId ? undefined : body.trim(),
        signedByName: signedBy.trim(),
        accessLevel: level,
      },
      () => {
        setTitle('');
        setBody('');
        setSignedBy('');
      }
    );
  };

  return (
    <Panel title={TEXT.CONSENTS}>
      <div className="flex flex-col gap-4">
        {props.consents.length === 0 ? (
          <EmptyState text={TEXT.CONSENTS_EMPTY} />
        ) : (
          <ul className="divide-y divide-line text-sm">
            {props.consents.map(row => (
              <li key={row.id} className="flex flex-col gap-1 py-2">
                <span className="font-bold">
                  {row.title}
                  {COMMON_TEXT.LIST_SEPARATOR}
                  {TEXT.VERSION(formatNumber(row.version))}
                </span>
                <span className="text-xs text-muted">
                  {row.signedByName}
                  {COMMON_TEXT.LIST_SEPARATOR}
                  {formatDateTime(row.signedAt)}
                  {COMMON_TEXT.LIST_SEPARATOR}
                  {CONSENT_LEVEL_LABELS[row.accessLevel]}
                </span>
                <details>
                  <summary className="inline-flex min-h-6 cursor-pointer items-center text-xs text-info">
                    {TEXT.CONSENT_BODY}
                  </summary>
                  <p className="mt-1 whitespace-pre-line">{row.body}</p>
                </details>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={submit} className="flex flex-col gap-3">
          <SelectField
            label={TEXT.SERVICE}
            placeholder={TEXT.CONSENT_CUSTOM}
            options={withText.map(service => ({
              value: service.id,
              label: `${service.name}${COMMON_TEXT.LIST_SEPARATOR}${TEXT.VERSION(formatNumber(service.consentVersion))}`,
            }))}
            value={serviceId}
            onChange={event => setServiceId(event.target.value)}
          />
          {serviceId ? null : (
            <>
              <TextField
                label={TEXT.CONSENT_TITLE}
                required
                value={title}
                onChange={event => setTitle(event.target.value)}
              />
              <TextAreaField
                label={TEXT.CONSENT_BODY}
                required
                rows={3}
                value={body}
                onChange={event => setBody(event.target.value)}
              />
            </>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label={TEXT.SIGNED_BY}
              required
              value={signedBy}
              onChange={event => setSignedBy(event.target.value)}
            />
            <SelectField
              label={TEXT.LEVEL}
              options={toOptions(CONSENT_LEVEL_LABELS)}
              value={level}
              onChange={event => setLevel(event.target.value as ConsentLevel)}
            />
          </div>
          <FormFooter
            label={TEXT.CONSENT_SAVE}
            isSaving={props.add.isBusy}
            error={props.add.error}
          />
        </form>
      </div>
    </Panel>
  );
}
