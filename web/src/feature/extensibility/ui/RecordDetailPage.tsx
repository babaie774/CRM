'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { EXT_PATHS, EXT_TEXT as TEXT } from '../constants/ext-text';
import type { LayoutSection, ObjectField } from '../hooks/types';
import { useRecordDetail } from '../hooks/useRecords';
import { showValue } from '../utils/record-values';

import { ErrorLine, Facts, linkClass } from './ext-ui';
import { LinksPanel } from './LinksPanel';
import { RecordForm } from './RecordForm';

/** Groups the fields by the viewer's layout; fields left out go last unless it is a summary. */
const sectionsFor = (
  fields: ObjectField[],
  sections: LayoutSection[],
  isSummary: boolean
): { title: string; fields: ObjectField[] }[] => {
  const byKey = new Map(fields.map(field => [field.key, field]));
  const used = new Set<string>();
  const result = sections.map(section => ({
    title: section.title,
    fields: section.fieldKeys.flatMap(key => {
      const field = byKey.get(key);
      if (!field) return [];
      used.add(key);
      return [field];
    }),
  }));
  const rest = fields.filter(field => !used.has(field.key));
  if (!isSummary && rest.length > 0)
    result.push({
      title: result.length > 0 ? TEXT.OTHER_FIELDS : TEXT.DETAILS,
      fields: rest,
    });
  return result.filter(section => section.fields.length > 0);
};

export function RecordDetailPage({
  typeKey,
  id,
}: {
  typeKey: string;
  id: string;
}) {
  const page = useRecordDetail(typeKey, id);
  const router = useRouter();
  const [isEditing, setEditing] = useState(false);
  const [isDeleting, setDeleting] = useState(false);

  if (page.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  if (page.isLoading || !page.type || !page.record) return <LoadingRows />;

  const { type, record } = page;
  const state = type.states.find(item => item.key === record.state);
  const moves = (state?.next ?? []).flatMap(key => {
    const target = type.states.find(item => item.key === key);
    return target ? [target] : [];
  });
  const sections = sectionsFor(
    type.fields,
    page.layout?.sections ?? [],
    page.layout?.isSummary ?? false
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={record.title}
        actions={
          type.canEdit ? (
            <>
              <Button variant="secondary" onClick={() => setEditing(true)}>
                {TEXT.EDIT}
              </Button>
              <Button variant="danger" onClick={() => setDeleting(true)}>
                {TEXT.DELETE}
              </Button>
            </>
          ) : null
        }
      />
      <Link href={EXT_PATHS.recordList(typeKey)} className={linkClass}>
        {TEXT.BACK_TO_LIST}: {type.name}
      </Link>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <Panel title={TEXT.STATE}>
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Chip label={state?.label ?? record.state} tone="info" />
                {record.isFromPortal ? <Chip label={TEXT.FROM_PORTAL} /> : null}
              </div>
              {type.canEdit && moves.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {moves.map(target => (
                    <Button
                      key={target.key}
                      variant="secondary"
                      isBusy={page.move.isBusy}
                      onClick={() =>
                        page.move.run({ id: record.id, state: target.key })
                      }
                    >
                      {TEXT.MOVE_TO(target.label)}
                    </Button>
                  ))}
                </div>
              ) : null}
              {type.canEdit && moves.length === 0 ? (
                <p className="text-sm text-muted">{TEXT.NO_MOVES}</p>
              ) : null}
              <ErrorLine text={page.move.error} />
            </div>
          </Panel>
          {sections.map(section => (
            <Panel key={section.title} title={section.title}>
              <Facts
                rows={section.fields.map(field => [
                  field.label,
                  showValue(field, record.data[field.key] ?? null),
                ])}
              />
            </Panel>
          ))}
          <Panel title={TEXT.DETAILS}>
            <Facts
              rows={[
                [TEXT.CONTACT, record.contactName ?? '—'],
                [TEXT.CREATED, formatDateTime(record.createdAt)],
                [TEXT.UPDATED, formatDateTime(record.updatedAt)],
              ]}
            />
          </Panel>
        </div>
        <LinksPanel
          recordId={record.id}
          typeKey={typeKey}
          canEdit={type.canEdit}
        />
      </div>
      <Modal
        title={TEXT.EDIT}
        isOpen={isEditing}
        onClose={() => setEditing(false)}
      >
        <RecordForm
          fields={type.fields}
          record={record}
          isSaving={page.save.isBusy}
          error={page.save.error}
          onSave={body =>
            page.save.run({ id: record.id, body }, () => setEditing(false))
          }
        />
      </Modal>
      <ConfirmModal
        title={TEXT.DELETE_RECORD}
        message={TEXT.DELETE_RECORD_MESSAGE}
        confirmLabel={TEXT.DELETE}
        isOpen={isDeleting}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onConfirm={() =>
          page.remove.run(record.id, () =>
            router.replace(EXT_PATHS.recordList(typeKey))
          )
        }
        onClose={() => setDeleting(false)}
      />
    </div>
  );
}
