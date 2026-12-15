'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { SECTION_LABELS } from '@/shared/constants/access-sections';

import {
  DEVELOPERS_PATH,
  INTEGRATIONS_TEXT,
} from '../constants/integrations-text';
import { useApiKeys } from '../hooks/useApiKeys';

import { ApiKeyForm } from './ApiKeyForm';
import { SecretNote } from './SecretNote';

const sectionNames = (sections: string[] | null): string =>
  sections?.length
    ? sections.map(section => SECTION_LABELS[section] ?? section).join('، ')
    : INTEGRATIONS_TEXT.ALL_SECTIONS;

export function ApiKeysPanel() {
  const keys = useApiKeys();
  return (
    <Panel title={INTEGRATIONS_TEXT.KEYS}>
      <p className="mb-3 text-sm text-muted">
        {INTEGRATIONS_TEXT.KEYS_HINT}{' '}
        <Link href={DEVELOPERS_PATH} className="text-info underline">
          {INTEGRATIONS_TEXT.DOCS_LINK}
        </Link>
      </p>
      {keys.createdKey ? (
        <SecretNote
          text={INTEGRATIONS_TEXT.NEW_KEY_VALUE}
          value={keys.createdKey}
          onDone={keys.clearCreatedKey}
        />
      ) : null}
      <ApiKeyForm
        sections={keys.sections}
        isBusy={keys.isCreating}
        onCreate={keys.create}
      />
      {keys.createError ? <ErrorNote text={keys.createError} /> : null}
      {keys.revokeError ? <ErrorNote text={keys.revokeError} /> : null}
      {keys.isLoading ? <LoadingRows /> : null}
      {keys.hasError ? <ErrorNote text={INTEGRATIONS_TEXT.LOAD_ERROR} /> : null}
      {!keys.isLoading && keys.keys.length === 0 ? (
        <EmptyState text={INTEGRATIONS_TEXT.NO_KEYS} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {keys.keys.map(key => (
          <li
            key={key.id}
            className="flex flex-wrap items-center justify-between gap-2 py-2"
          >
            <div className="min-w-0">
              <p className="font-bold">
                {key.name}{' '}
                {key.isTest ? (
                  <Chip label={INTEGRATIONS_TEXT.TEST_KEY} tone="info" />
                ) : null}{' '}
                <span className="font-normal text-muted" dir="ltr">
                  {key.displayPrefix}…
                </span>
              </p>
              <p className="text-xs text-muted">
                {key.canWrite
                  ? INTEGRATIONS_TEXT.READ_WRITE
                  : INTEGRATIONS_TEXT.READ_ONLY}{' '}
                · {sectionNames(key.sections)} · {INTEGRATIONS_TEXT.LAST_USED}:{' '}
                {key.lastUsedAt
                  ? formatDateTime(key.lastUsedAt)
                  : INTEGRATIONS_TEXT.NEVER}
              </p>
            </div>
            {key.revokedAt ? (
              <Chip label={INTEGRATIONS_TEXT.REVOKED} tone="bad" />
            ) : (
              <Button
                variant="ghost"
                aria-label={INTEGRATIONS_TEXT.REVOKE_LABEL(key.name)}
                isBusy={keys.revokingId === key.id}
                onClick={() => keys.revoke(key.id)}
              >
                {INTEGRATIONS_TEXT.REVOKE}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
