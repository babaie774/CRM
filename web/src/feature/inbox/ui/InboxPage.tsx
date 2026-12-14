'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import {
  INBOX_PATHS,
  INBOX_TEXT as TEXT,
  SCOPE_LABELS,
  STATUS_LABELS,
} from '../constants/inbox-text';
import { useInboxPage } from '../hooks/useInbox';

import { ConversationList } from './ConversationList';
import { ConversationPane } from './ConversationPane';
import { Hint, linkClass } from './inbox-ui';

const PAGE_LIMIT = 30;
const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

/** Website chat and messenger conversations in one place (06, 25.x). */
export function InboxPage() {
  const page = useInboxPage();
  const items = page.result?.items ?? [];
  const scopes = Object.entries(SCOPE_LABELS).filter(
    ([value]) => value !== 'all' || page.canSeeAll
  );
  const channelOptions = page.channels.map(channel => ({
    value: channel.id,
    label: channel.name,
  }));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <Hint>{TEXT.HINT}</Hint>
      {page.canEditChannels ? (
        <Link href={INBOX_PATHS.settings} className={linkClass}>
          {TEXT.SETTINGS_LINK}
        </Link>
      ) : null}
      <div role="tablist" className="flex flex-wrap gap-2 border-b border-line">
        {scopes.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={page.scope === value}
            onClick={() => page.setScope(value)}
            className={`min-h-9 border-b-2 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-accent ${
              page.scope === value
                ? 'border-accent text-ink'
                : 'border-transparent text-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div
          className={`flex flex-col gap-3 ${page.openId ? 'max-lg:hidden' : ''}`}
        >
          <Filters page={page} channelOptions={channelOptions} />
          {page.isLoading ? <LoadingRows /> : null}
          {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
          {page.result && items.length === 0 ? (
            <EmptyState text={TEXT.EMPTY} />
          ) : null}
          {items.length > 0 ? (
            <ConversationList
              items={items}
              openId={page.openId}
              onOpen={page.open}
            />
          ) : null}
          {page.result ? (
            <Pagination
              page={page.page}
              limit={PAGE_LIMIT}
              total={page.result.total}
              onChange={page.setPage}
            />
          ) : null}
        </div>
        <div className={page.openId ? '' : 'max-lg:hidden'}>
          {page.openId ? (
            <ConversationPane
              key={page.openId}
              id={page.openId}
              onBack={page.closePane}
            />
          ) : (
            <EmptyState text={TEXT.PICK} />
          )}
        </div>
      </div>
    </div>
  );
}

function Filters({
  page,
  channelOptions,
}: {
  page: ReturnType<typeof useInboxPage>;
  channelOptions: { value: string; label: string }[];
}) {
  const [search, setSearch] = useState(page.search);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    page.setSearch(search.trim());
  };
  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={submit} className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            label={TEXT.SEARCH}
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          {TEXT.SEARCH_BUTTON}
        </Button>
      </form>
      <div className="grid grid-cols-2 gap-2">
        <SelectField
          label={TEXT.STATUS}
          placeholder={TEXT.ALL}
          options={STATUS_OPTIONS}
          value={page.status}
          onChange={event => page.setStatus(event.target.value)}
        />
        {channelOptions.length > 0 ? (
          <SelectField
            label={TEXT.CHANNEL}
            placeholder={TEXT.ALL}
            options={channelOptions}
            value={page.channelId}
            onChange={event => page.setChannel(event.target.value)}
          />
        ) : null}
      </div>
    </div>
  );
}
