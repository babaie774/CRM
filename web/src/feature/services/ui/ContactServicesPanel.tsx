'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { LoadingRows } from '@/shared/components/base/StateViews';

import {
  DOC_STATUS_LABELS,
  DOC_STATUS_TONES,
  JOB_STATUS_LABELS,
  JOB_STATUS_TONES,
  SERVICE_PATHS,
  SERVICES_TEXT as TEXT,
} from '../constants/services-text';
import { useContactServices } from '../hooks/useContactServices';
import { useContactCredits } from '../hooks/useGroupSessions';

import { linkClass } from './services-ui';

/** The contact's jobs, document requests and session credits. */
export function ContactServicesPanel({ contactId }: { contactId: string }) {
  const services = useContactServices(contactId);
  const credits = useContactCredits(contactId);
  const [isAdding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [total, setTotal] = useState('10');

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    credits.add.run(
      { contactId, title: title.trim(), total: Number(total) },
      () => {
        setAdding(false);
        setTitle('');
      }
    );
  };

  return (
    <Panel title={TEXT.CONTACT_PANEL}>
      {services.isLoading ? <LoadingRows /> : null}
      <div className="flex flex-col gap-3 text-sm">
        {services.jobs.length > 0 ? (
          <ul aria-label={TEXT.OPEN_ITEMS} className="flex flex-col gap-1">
            {services.jobs.map(job => (
              <li key={job.id} className="flex flex-wrap items-center gap-2">
                <Link href={SERVICE_PATHS.job(job.id)} className={linkClass}>
                  {job.title}
                </Link>
                <Chip
                  label={JOB_STATUS_LABELS[job.status]}
                  tone={JOB_STATUS_TONES[job.status]}
                />
              </li>
            ))}
          </ul>
        ) : null}
        {services.documents.length > 0 ? (
          <ul aria-label={TEXT.DOC_ITEMS} className="flex flex-col gap-1">
            {services.documents.map(doc => (
              <li key={doc.id} className="flex flex-wrap items-center gap-2">
                <Link
                  href={SERVICE_PATHS.document(doc.id)}
                  className={linkClass}
                >
                  {doc.title}
                </Link>
                <Chip
                  label={DOC_STATUS_LABELS[doc.status]}
                  tone={DOC_STATUS_TONES[doc.status]}
                />
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-col gap-1">
          <span className="font-bold">{TEXT.CREDITS}</span>
          {credits.credits.length === 0 && !credits.isLoading ? (
            <span className="text-muted">{TEXT.NO_CREDITS}</span>
          ) : null}
          {credits.credits.map(credit => (
            <span key={credit.id}>
              {credit.title} · {TEXT.CREDIT_USED(credit.used, credit.total)}
            </span>
          ))}
        </div>
        {isAdding ? (
          <form onSubmit={add} className="flex flex-col gap-2">
            <TextField
              label={TEXT.TITLE_FIELD}
              required
              value={title}
              onChange={event => setTitle(event.target.value)}
            />
            <TextField
              label={TEXT.CREDIT_TOTAL}
              type="number"
              min={1}
              required
              value={total}
              onChange={event => setTotal(event.target.value)}
            />
            <FormFooter
              label={TEXT.SAVE}
              isSaving={credits.add.isBusy}
              error={credits.add.error}
            />
          </form>
        ) : (
          <div>
            <Button variant="secondary" onClick={() => setAdding(true)}>
              {TEXT.ADD_CREDIT}
            </Button>
          </div>
        )}
      </div>
    </Panel>
  );
}
