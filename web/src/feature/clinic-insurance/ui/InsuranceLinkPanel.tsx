'use client';

import { useState, type FormEvent } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import {
  MODE_LABELS,
  CLINIC_INSURANCE_TEXT as TEXT,
} from '../constants/clinic-insurance-text';
import type { InsuranceLink, InsuranceLinkMode } from '../hooks/types';
import { useInsuranceLink } from '../hooks/useInsuranceLink';

import { Hint } from './insurance-ui';

const MODE_OPTIONS = Object.entries(MODE_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const URL_MAX = 300;
const CODE_MAX = 40;
const SECRET_MAX = 500;

type LinkState = ReturnType<typeof useInsuranceLink>;

function LinkForm({ link, page }: { link: InsuranceLink; page: LinkState }) {
  const [mode, setMode] = useState<InsuranceLinkMode>(link.mode);
  const [baseUrl, setBaseUrl] = useState(link.baseUrl ?? '');
  const [centerCode, setCenterCode] = useState(link.centerCode ?? '');
  const [apiToken, setApiToken] = useState('');
  const isBridge = mode === 'http_json';

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    page.save.run(
      {
        mode,
        baseUrl: baseUrl.trim() || null,
        centerCode: centerCode.trim() || null,
        apiToken: apiToken.trim() || undefined,
      },
      () => setApiToken('')
    );
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <Hint>{TEXT.LINK_HINT}</Hint>
      <SelectField
        label={TEXT.MODE}
        options={MODE_OPTIONS}
        value={mode}
        disabled={!page.canEdit}
        onChange={event => setMode(event.target.value as InsuranceLinkMode)}
      />
      {isBridge ? (
        <>
          <TextField
            label={TEXT.BASE_URL}
            type="url"
            dir="ltr"
            required
            maxLength={URL_MAX}
            value={baseUrl}
            disabled={!page.canEdit}
            onChange={event => setBaseUrl(event.target.value)}
          />
          <TextField
            label={TEXT.API_TOKEN}
            hint={link.hasApiToken ? TEXT.SAVED_SECRET : undefined}
            type="password"
            autoComplete="new-password"
            dir="ltr"
            maxLength={SECRET_MAX}
            value={apiToken}
            disabled={!page.canEdit}
            onChange={event => setApiToken(event.target.value)}
          />
        </>
      ) : null}
      <TextField
        label={TEXT.CENTER_CODE}
        dir="ltr"
        maxLength={CODE_MAX}
        value={centerCode}
        disabled={!page.canEdit}
        onChange={event => setCenterCode(event.target.value)}
      />
      {link.lastError ? (
        <p className="text-sm text-danger">{TEXT.LAST_ERROR(link.lastError)}</p>
      ) : null}
      {page.canEdit ? (
        <FormFooter
          label={TEXT.SAVE_LINK}
          isSaving={page.save.isBusy}
          error={page.save.error}
        />
      ) : null}
    </form>
  );
}

/** Clinic settings: manual or a bridge to the insurers (28.14). */
export function InsuranceLinkPanel() {
  const page = useInsuranceLink();
  return (
    <Panel title={TEXT.LINK_TITLE}>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.link ? <LinkForm link={page.link} page={page} /> : null}
    </Panel>
  );
}
