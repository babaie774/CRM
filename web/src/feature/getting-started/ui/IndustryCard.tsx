'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { CheckboxField } from '@/shared/components/base/Field';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  INDUSTRY_HINTS,
  INDUSTRY_LABELS,
  PART_LABELS,
  START_TEXT as TEXT,
} from '../constants/start-text';
import type { SetupIndustry } from '../hooks/types';
import type { SetupPageState } from '../hooks/useSetupPage';

const label = (key: string) => PART_LABELS[key] ?? key;

export function IndustryCard({
  item,
  install,
}: {
  item: SetupIndustry;
  install: SetupPageState['install'];
}) {
  const [withSamples, setWithSamples] = useState(true);
  const done = item.install;
  const title = INDUSTRY_LABELS[item.industry];
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
      <h2 className="flex flex-wrap items-center gap-2 font-bold">
        {title}
        {done ? <Chip label={TEXT.INSTALLED} tone="good" /> : null}
      </h2>
      <p className="text-sm text-muted">{INDUSTRY_HINTS[item.industry]}</p>
      {done ? (
        <div className="flex flex-col gap-1 text-sm">
          <p className="text-muted">
            {TEXT.INSTALLED_AT}: {formatDate(done.createdAt)}
          </p>
          <ul className="list-inside list-disc">
            {Object.entries(done.counts).map(([key, count]) => (
              <li key={key}>
                {label(key)}: {formatNumber(count)} {TEXT.ADDED}
              </li>
            ))}
          </ul>
          {done.failed.length ? (
            <p role="alert" className="text-danger">
              {TEXT.FAILED} {done.failed.map(label).join('، ')}
            </p>
          ) : null}
        </div>
      ) : (
        <>
          <div className="text-sm">
            <p className="font-bold">{TEXT.WHAT_IT_ADDS}</p>
            {item.parts.length ? (
              <ul className="list-inside list-disc">
                {item.parts.map(part => (
                  <li key={part}>{label(part)}</li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{TEXT.NOTHING_TO_ADD}</p>
            )}
          </div>
          <CheckboxField
            label={TEXT.WITH_SAMPLES}
            checked={withSamples}
            onChange={setWithSamples}
          />
          <Button
            className="self-start"
            aria-label={`${TEXT.INSTALL}: ${title}`}
            isBusy={install.industry === item.industry}
            disabled={!item.parts.length}
            onClick={() => install.run({ industry: item.industry, withSamples })}
          >
            {TEXT.INSTALL}
          </Button>
        </>
      )}
    </section>
  );
}
