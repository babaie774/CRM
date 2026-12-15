'use client';

import { Button } from '@/shared/components/base/Button';
import { TextAreaField, TextField } from '@/shared/components/base/Field';
import { ErrorNote } from '@/shared/components/base/StateViews';

import { DEVELOPERS_TEXT } from '../constants/developers-text';
import { useTryIt } from '../hooks/useTryIt';
import type { Endpoint } from '../utils/openapi';

import { CodeBlock } from './CodeBlock';

const BODY_ROWS = 8;

/** Sends this endpoint with the test key typed at the top of the page (16.15). */
export function TryItForm({
  endpoint,
  apiKey,
}: {
  endpoint: Endpoint;
  apiKey: string;
}) {
  const tryIt = useTryIt(endpoint, apiKey);
  const fields = endpoint.parameters.filter(
    parameter => parameter.in === 'path' || parameter.in === 'query'
  );
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-md border border-line p-3">
      <h4 className="text-sm font-bold">{DEVELOPERS_TEXT.TRY}</h4>
      {fields.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {fields.map(parameter => (
            <TextField
              key={`${parameter.in}-${parameter.name}`}
              label={`${parameter.name}${parameter.required ? ' *' : ''}`}
              dir="ltr"
              value={tryIt.values[parameter.name] ?? ''}
              onChange={event =>
                tryIt.setValue(parameter.name, event.target.value)
              }
            />
          ))}
        </div>
      ) : null}
      {tryIt.hasBody ? (
        <TextAreaField
          label={DEVELOPERS_TEXT.TRY_BODY}
          dir="ltr"
          rows={BODY_ROWS}
          value={tryIt.bodyText}
          onChange={event => tryIt.setBodyText(event.target.value)}
        />
      ) : null}
      <div>
        <Button
          onClick={tryIt.send}
          disabled={!tryIt.canSend}
          isBusy={tryIt.isSending}
        >
          {DEVELOPERS_TEXT.TRY_SEND}
        </Button>
      </div>
      {tryIt.bodyError ? <ErrorNote text={tryIt.bodyError} /> : null}
      {tryIt.result ? (
        <div role="status" className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <p className="text-sm font-bold">
            {DEVELOPERS_TEXT.TRY_RESULT(
              tryIt.result.status,
              tryIt.result.durationMs
            )}
          </p>
          {Object.keys(tryIt.result.headers).length ? (
            <CodeBlock value={tryIt.result.headers} />
          ) : null}
          <CodeBlock value={tryIt.result.text} />
        </div>
      ) : null}
    </div>
  );
}
