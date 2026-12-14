'use client';

import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { EXT_PATHS, EXT_TEXT as TEXT } from '../constants/ext-text';
import { useTypeEditor, useTypeList } from '../hooks/useTypeSettings';

import { Hint, buttonLinkClass, linkClass } from './ext-ui';
import { LayoutEditor } from './LayoutEditor';
import { TypeEditor } from './TypeEditor';
import { VersionsPanel } from './VersionsPanel';

export function TypeSettingsPage() {
  const page = useTypeList();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TYPES_TITLE}
        actions={
          page.canEdit ? (
            <Link href={EXT_PATHS.newType} className={buttonLinkClass}>
              {TEXT.NEW_TYPE}
            </Link>
          ) : null
        }
      />
      <Hint>{TEXT.TYPES_HINT}</Hint>
      {!page.canEdit ? <Hint>{TEXT.READ_ONLY}</Hint> : null}
      <section className="rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && page.types.length === 0 ? (
          <EmptyState text={TEXT.NO_TYPES} />
        ) : null}
        {page.types.length > 0 ? (
          <DataTable
            caption={TEXT.TYPES_TITLE}
            heads={[TEXT.NAME, TEXT.KEY, TEXT.FIELDS, TEXT.STATES, TEXT.STATE]}
            rows={page.types.map(type => ({
              key: type.id,
              cells: [
                <Link
                  key="name"
                  href={EXT_PATHS.type(type.key)}
                  className={`${linkClass} font-bold`}
                >
                  {type.name}
                </Link>,
                <span key="key" dir="ltr">
                  {type.key}
                </span>,
                formatNumber(type.fields.length),
                formatNumber(type.states.length),
                <span key="chips" className="flex flex-wrap gap-1">
                  <Chip label={TEXT.VERSION(type.version)} />
                  {type.packageKey ? (
                    <Chip label={TEXT.PACKAGE_ITEM} tone="info" />
                  ) : null}
                  {type.isArchived ? (
                    <Chip label={TEXT.ARCHIVED} tone="warn" />
                  ) : null}
                </span>,
              ],
            }))}
          />
        ) : null}
      </section>
    </div>
  );
}

/** Editor of one type, or of a new one when typeKey is null. */
export function TypeEditPage({ typeKey }: { typeKey: string | null }) {
  const page = useTypeEditor(typeKey);
  if (page.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  if (page.isLoading) return <LoadingRows />;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={page.type?.name ?? TEXT.NEW_TYPE} />
      <Link href={EXT_PATHS.types} className={linkClass}>
        {TEXT.TYPES_TITLE}
      </Link>
      {!page.canEdit ? <Hint>{TEXT.READ_ONLY}</Hint> : null}
      <TypeEditor
        key={page.type ? `${page.type.id}-${page.type.version}` : 'new'}
        type={page.type}
        save={page.save}
      />
      {page.type ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <LayoutEditor typeKey={page.type.key} />
          <VersionsPanel kind="object_type" refId={page.type.id} />
        </div>
      ) : null}
    </div>
  );
}
