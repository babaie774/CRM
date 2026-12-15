'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Pagination } from '@/shared/components/base/Pagination';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { AI_PATHS, AI_TEXT as TEXT } from '../constants/ai-text';
import type { useAiTools } from '../hooks/useAiTools';

import { linkClass, textOf } from './ai-ui';
import { effectiveOutput } from './insight-edit';

const SNIPPET_LENGTH = 220;

/** Words anywhere in the call transcripts (14.01). */
export function TranscriptSearch({
  tools,
}: {
  tools: ReturnType<typeof useAiTools>;
}) {
  const [value, setValue] = useState(tools.search);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    tools.setSearch(value.trim());
  };

  return (
    <Panel title={TEXT.TRANSCRIPTS}>
      <form onSubmit={submit} className="mb-3 flex flex-wrap items-end gap-2">
        <TextField
          label={TEXT.SEARCH}
          type="search"
          value={value}
          onChange={event => setValue(event.target.value)}
        />
        <Button type="submit" variant="secondary">
          {TEXT.SEARCH_BUTTON}
        </Button>
      </form>
      {tools.transcripts.length === 0 ? (
        <EmptyState text={TEXT.TRANSCRIPTS_EMPTY} />
      ) : (
        <ul className="flex flex-col gap-3">
          {tools.transcripts.map(item => (
            <li
              key={item.id}
              className="border-b border-line pb-2 last:border-0"
            >
              <p className="text-xs text-muted">
                {formatDateTime(item.createdAt)}
              </p>
              <p className="text-sm">
                {textOf(effectiveOutput(item).transcript).slice(
                  0,
                  SNIPPET_LENGTH
                )}
              </p>
              {item.subjectId ? (
                <Link
                  href={AI_PATHS.callOf(item.subjectId)}
                  className={linkClass}
                >
                  {TEXT.OPEN_CALL}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {tools.transcriptTotal > tools.transcriptLimit ? (
        <div className="mt-3">
          <Pagination
            page={tools.page}
            limit={tools.transcriptLimit}
            total={tools.transcriptTotal}
            onChange={tools.setPage}
          />
        </div>
      ) : null}
    </Panel>
  );
}
