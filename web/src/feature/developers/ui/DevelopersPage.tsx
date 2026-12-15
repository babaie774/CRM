'use client';

import { useState } from 'react';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { DEVELOPERS_TEXT } from '../constants/developers-text';
import { useDevelopersPage } from '../hooks/useDevelopersPage';

import { EndpointCard } from './EndpointCard';
import { GuideSection } from './GuideSection';
import { WebhookGuide } from './WebhookGuide';

const NAV = [
  { href: '#guide', label: () => DEVELOPERS_TEXT.GUIDE },
  { href: '#endpoints', label: () => DEVELOPERS_TEXT.ENDPOINTS },
  { href: '#webhooks', label: () => DEVELOPERS_TEXT.WEBHOOKS },
];

/** The public API docs site with "try it" (16.15). Needs no sign-in. */
export function DevelopersPage() {
  const page = useDevelopersPage();
  const [apiKey, setApiKey] = useState('');
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div>
        <PageHeader
          title={`${DEVELOPERS_TEXT.TITLE}${page.version ? ` · v${page.version}` : ''}`}
        />
        <p className="text-sm leading-7">{DEVELOPERS_TEXT.INTRO}</p>
        <nav aria-label={DEVELOPERS_TEXT.NAV_LABEL} className="mt-3">
          <ul className="flex flex-wrap gap-3 text-sm">
            {NAV.map(item => (
              <li key={item.href}>
                <a href={item.href} className="text-info underline">
                  {item.label()}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <GuideSection />
      <section
        aria-labelledby="endpoints"
        className="grid grid-cols-[minmax(0,1fr)] gap-3"
      >
        <h2 id="endpoints" className="text-lg font-bold">
          {DEVELOPERS_TEXT.ENDPOINTS}
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField
            label={DEVELOPERS_TEXT.TRY_KEY}
            hint={DEVELOPERS_TEXT.TRY_KEY_HINT}
            type="password"
            autoComplete="off"
            dir="ltr"
            value={apiKey}
            onChange={event => setApiKey(event.target.value)}
          />
          <TextField
            label={DEVELOPERS_TEXT.SEARCH}
            type="search"
            value={page.search}
            onChange={event => page.setSearch(event.target.value)}
          />
          <SelectField
            label={DEVELOPERS_TEXT.GROUP}
            placeholder={DEVELOPERS_TEXT.ALL_GROUPS}
            options={page.tags.map(tag => ({ value: tag, label: tag }))}
            value={page.tag}
            onChange={event => page.setTag(event.target.value)}
          />
        </div>
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={DEVELOPERS_TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && !page.hasError && page.groups.length === 0 ? (
          <EmptyState text={DEVELOPERS_TEXT.NO_ENDPOINTS} />
        ) : null}
        {page.groups.map(group => (
          <div key={group.tag} className="grid grid-cols-[minmax(0,1fr)] gap-2">
            <h3 dir="ltr" className="text-start font-bold">
              {group.tag}
            </h3>
            {group.endpoints.map(endpoint => (
              <EndpointCard
                key={endpoint.id}
                endpoint={endpoint}
                apiKey={apiKey}
              />
            ))}
          </div>
        ))}
      </section>
      <WebhookGuide />
    </div>
  );
}
