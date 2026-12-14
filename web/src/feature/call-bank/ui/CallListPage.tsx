'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { StatCard } from '@/shared/components/base/StatCard';
import { TextField } from '@/shared/components/base/Field';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import {
  CALL_BANK_PATHS,
  CALL_BANK_TEXT as TEXT,
  KIND_LABELS,
} from '../constants/call-bank-text';
import type { CallListStats } from '../hooks/types';
import { useCallListPage } from '../hooks/useCallListPage';

import { ErrorLine, linkClass, toNumber } from './call-bank-ui';
import { CallListForm } from './CallListForm';
import { ImportPanel } from './ImportPanel';
import { RecordsTable } from './RecordsTable';

const ofTotal = (stats: CallListStats) =>
  `${TEXT.OF_TOTAL} ${formatNumber(stats.total)} ${TEXT.ROWS}`;

function StatsRow({ stats }: { stats: CallListStats }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label={TEXT.STAT_POOL}
        value={formatNumber(stats.pool)}
        note={ofTotal(stats)}
      />
      <StatCard
        label={TEXT.STAT_ACTIVE}
        value={formatNumber(stats.active)}
        note={`${TEXT.STAT_NOT_CALLED}: ${formatNumber(stats.notCalled)}`}
      />
      <StatCard
        label={TEXT.STAT_SALES}
        value={formatNumber(stats.sales)}
        note={`${TEXT.STAT_EVER}: ${formatNumber(stats.everCalled)}`}
      />
      <StatCard
        label={TEXT.STAT_CLOSED}
        value={formatNumber(stats.closed + stats.dnc)}
        note={ofTotal(stats)}
      />
    </div>
  );
}

/** One call list: figures, import, activation, new round and rows (27.02–27.04, 27.09). */
export function CallListPage({ id }: { id: string }) {
  const page = useCallListPage(id);
  const [isEditing, setIsEditing] = useState(false);
  const [isRecharging, setIsRecharging] = useState(false);
  const [count, setCount] = useState('100');
  const [done, setDone] = useState('');

  const activate = (event: FormEvent) => {
    event.preventDefault();
    page.activate.run({ id, count: toNumber(count, 1) }, result =>
      setDone(`${formatNumber(result.total)} ${TEXT.ACTIVATED}`)
    );
  };

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !page.list) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  const list = page.list;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={list.name}
        actions={
          <span className="flex flex-wrap items-center gap-2">
            <Link href={CALL_BANK_PATHS.lists} className={linkClass}>
              {TEXT.LISTS_TITLE}
            </Link>
            <Button variant="secondary" onClick={() => setIsEditing(true)}>
              {TEXT.EDIT}
            </Button>
          </span>
        }
      />
      <p className="text-sm text-muted">
        {[
          `${TEXT.KIND}: ${KIND_LABELS[list.kind]}`,
          `${TEXT.ROUND} ${formatNumber(list.round)}`,
        ].join(TEXT.SEPARATOR)}
      </p>
      {page.stats ? <StatsRow stats={page.stats} /> : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title={TEXT.ACTIVATE}>
          <form onSubmit={activate} className="flex flex-wrap items-end gap-3">
            <div className="w-40">
              <TextField
                label={TEXT.ACTIVATE_COUNT}
                type="number"
                min={1}
                value={count}
                onChange={event => setCount(event.target.value)}
              />
            </div>
            <Button type="submit" isBusy={page.activate.isBusy}>
              {TEXT.ACTIVATE}
            </Button>
            <Button variant="secondary" onClick={() => setIsRecharging(true)}>
              {TEXT.RECHARGE}
            </Button>
          </form>
          <ErrorLine text={page.activate.error} />
          {done ? (
            <p role="status" className="mt-2 text-sm">
              {done}
            </p>
          ) : null}
        </Panel>
        <ImportPanel list={list} />
      </div>
      <RecordsTable page={page} />
      <Modal
        title={TEXT.EDIT_LIST}
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
      >
        <CallListForm
          initial={list}
          isSaving={page.save.isBusy}
          error={page.save.error}
          onSubmit={input =>
            page.save.run({ ...input, id }, () => setIsEditing(false))
          }
        />
      </Modal>
      <ConfirmModal
        title={TEXT.CONFIRM_TITLE}
        message={TEXT.RECHARGE_CONFIRM}
        confirmLabel={TEXT.RECHARGE}
        isOpen={isRecharging}
        isBusy={page.recharge.isBusy}
        error={page.recharge.error}
        onConfirm={() =>
          page.recharge.run(id, result => {
            setIsRecharging(false);
            setDone(`${formatNumber(result.total)} ${TEXT.RECHARGED}`);
          })
        }
        onClose={() => setIsRecharging(false)}
      />
    </div>
  );
}
