'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate } from '@/shared/utils/format';

import { EXT_PATHS, EXT_TEXT as TEXT } from '../constants/ext-text';
import { useRecordList } from '../hooks/useRecords';
import { showValue } from '../utils/record-values';

import { linkClass } from './ext-ui';
import { RecordForm } from './RecordForm';

const MAX_COLUMNS = 3;

/** Records of one custom type, with a state filter and a create form. */
export function RecordListPage({ typeKey }: { typeKey: string }) {
  const list = useRecordList(typeKey);
  const router = useRouter();
  const [isCreating, setCreating] = useState(false);
  const { type } = list;
  const items = list.result?.items ?? [];

  if (list.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  if (!type) return <LoadingRows />;

  const columns = type.fields
    .filter(field => field.type !== 'contact')
    .slice(0, MAX_COLUMNS);
  const stateLabel = (key: string) =>
    type.states.find(state => state.key === key)?.label ?? key;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={type.name}
        actions={
          type.canEdit ? (
            <Button onClick={() => setCreating(true)}>{TEXT.NEW_RECORD}</Button>
          ) : null
        }
      />
      <Link href={EXT_PATHS.records} className={linkClass}>
        {TEXT.RECORDS_TITLE}
      </Link>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <TextField
          label={TEXT.SEARCH}
          type="search"
          defaultValue={list.search}
          onChange={event => list.setSearch(event.target.value)}
        />
        <SelectField
          label={TEXT.STATE}
          placeholder={TEXT.ALL}
          value={list.state}
          onChange={event => list.setState(event.target.value)}
          options={type.states.map(state => ({
            value: state.key,
            label: state.label,
          }))}
        />
      </div>
      <section className="rounded-lg border border-line bg-surface">
        {list.isLoading ? <LoadingRows /> : null}
        {list.result && items.length === 0 ? (
          <EmptyState text={TEXT.NO_RECORDS} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={type.name}
            heads={[
              TEXT.TITLE,
              ...columns.map(field => field.label),
              TEXT.CONTACT,
              TEXT.STATE,
              TEXT.UPDATED,
            ]}
            rows={items.map(record => ({
              key: record.id,
              cells: [
                <Link
                  key="title"
                  href={EXT_PATHS.record(typeKey, record.id)}
                  className={`${linkClass} font-bold`}
                >
                  {record.title}
                </Link>,
                ...columns.map(field =>
                  showValue(field, record.data[field.key] ?? null)
                ),
                record.contactName ?? '—',
                <span key="state" className="flex flex-wrap gap-1">
                  <Chip label={stateLabel(record.state)} tone="info" />
                  {record.isFromPortal ? (
                    <Chip label={TEXT.FROM_PORTAL} />
                  ) : null}
                </span>,
                formatDate(record.updatedAt),
              ],
            }))}
          />
        ) : null}
      </section>
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
      <Modal
        title={TEXT.NEW_RECORD}
        isOpen={isCreating}
        onClose={() => setCreating(false)}
      >
        <RecordForm
          fields={type.fields}
          isSaving={list.create.isBusy}
          error={list.create.error}
          onSave={body =>
            list.create.run({ body }, record =>
              router.push(EXT_PATHS.record(typeKey, record.id))
            )
          }
        />
      </Modal>
    </div>
  );
}
