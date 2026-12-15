'use client';

import { DataTable } from '@/shared/components/base/DataTable';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { CALLS_TEXT as TEXT, formatSeconds } from '../constants/calls-text';
import { useCallStats } from '../hooks/useCalls';

/** Calls per operator in a date range (managers only). */
export function CallStatsPanel() {
  const stats = useCallStats(true);

  return (
    <Panel title={TEXT.STATS}>
      <div className="mb-3 flex flex-wrap gap-3">
        <TextField
          label={TEXT.FROM}
          type="date"
          value={stats.range.from}
          onChange={event => stats.setRange('from', event.target.value)}
        />
        <TextField
          label={TEXT.TO}
          type="date"
          value={stats.range.to}
          onChange={event => stats.setRange('to', event.target.value)}
        />
      </div>
      {stats.isLoading ? <LoadingRows /> : null}
      {!stats.isLoading && stats.rows.length === 0 ? (
        <EmptyState text={TEXT.NO_STATS} />
      ) : null}
      {stats.rows.length > 0 ? (
        <DataTable
          caption={TEXT.STATS}
          heads={[
            TEXT.OPERATOR,
            TEXT.TOTAL,
            TEXT.INBOUND_COUNT,
            TEXT.OUTBOUND_COUNT,
            TEXT.ANSWERED,
            TEXT.MISSED,
            TEXT.AVG_WAIT,
            TEXT.AVG_TALK,
          ]}
          rows={stats.rows.map(row => ({
            key: row.userId ?? 'none',
            cells: [
              row.userName ?? TEXT.UNASSIGNED,
              formatNumber(row.total),
              formatNumber(row.inbound),
              formatNumber(row.outbound),
              formatNumber(row.answered),
              formatNumber(row.missed),
              formatSeconds(row.avgWaitSeconds),
              formatSeconds(row.avgTalkSeconds),
            ],
          }))}
        />
      ) : null}
    </Panel>
  );
}
