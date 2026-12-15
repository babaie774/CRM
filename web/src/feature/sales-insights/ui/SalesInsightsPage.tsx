'use client';

import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { INSIGHTS_TEXT as TEXT } from '../constants/sales-insights-text';
import { useSalesInsights } from '../hooks/useSalesInsights';

import { FunnelCards } from './FunnelCards';
import {
  CampaignsTable,
  durationText,
  ExpertsTable,
  ForecastTable,
  ReasonsTable,
  SourcesTable,
  StagesTable,
} from './InsightTables';
import { QueryPanel } from './QueryPanel';
import { TargetsPanel } from './TargetsPanel';

const isEmptyList = (rows: unknown[]) => rows.length === 0;

export function SalesInsightsPage() {
  const page = useSalesInsights();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2">
        <TextField
          label={TEXT.FROM}
          type="date"
          dir="ltr"
          value={page.range.from}
          onChange={event => page.setRange('from', event.target.value)}
        />
        <TextField
          label={TEXT.TO}
          type="date"
          dir="ltr"
          value={page.range.to}
          onChange={event => page.setRange('to', event.target.value)}
        />
      </div>
      <section aria-label={TEXT.FUNNEL}>
        {page.funnel.isPending ? <LoadingRows /> : null}
        {page.funnel.isError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {page.funnel.data ? <FunnelCards funnel={page.funnel.data} /> : null}
      </section>
      <QueryPanel
        title={TEXT.SOURCES}
        query={page.sources}
        isEmpty={data => !data.sources.length && !data.campaigns.length}
      >
        {data => (
          <div className="flex flex-col gap-4">
            <SourcesTable rows={data.sources} />
            {data.campaigns.length ? (
              <CampaignsTable rows={data.campaigns} />
            ) : null}
          </div>
        )}
      </QueryPanel>
      <QueryPanel
        title={TEXT.EXPERTS}
        query={page.experts}
        isEmpty={isEmptyList}
      >
        {rows => <ExpertsTable rows={rows} />}
      </QueryPanel>
      <QueryPanel
        title={TEXT.STAGES}
        query={page.stages}
        isEmpty={isEmptyList}
        actions={
          <SelectField
            label={TEXT.PIPELINE}
            options={page.pipelines.map(pipeline => ({
              value: pipeline.id,
              label: pipeline.name,
            }))}
            value={page.pipelineId}
            onChange={event => page.setPipeline(event.target.value)}
          />
        }
      >
        {rows => <StagesTable rows={rows} />}
      </QueryPanel>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <QueryPanel
          title={TEXT.LOST_REASONS}
          query={page.lostReasons}
          isEmpty={data => !data.leads.length && !data.deals.length}
        >
          {data => (
            <div className="flex flex-col gap-4">
              <ReasonsTable caption={TEXT.LEAD_REASONS} rows={data.leads} />
              <ReasonsTable caption={TEXT.DEAL_REASONS} rows={data.deals} />
            </div>
          )}
        </QueryPanel>
        <QueryPanel
          title={TEXT.CONVERSION_TIME}
          query={page.conversion}
          isEmpty={() => false}
        >
          {data => (
            <dl className="flex flex-col gap-2 text-sm">
              <dt className="text-muted">{TEXT.LEAD_TO_CUSTOMER}</dt>
              <dd className="font-bold">{durationText(data.leads)}</dd>
              <dt className="text-muted">{TEXT.DEAL_TO_WON}</dt>
              <dd className="font-bold">{durationText(data.deals)}</dd>
            </dl>
          )}
        </QueryPanel>
      </div>
      <QueryPanel
        title={TEXT.FORECAST}
        query={page.forecast}
        isEmpty={isEmptyList}
      >
        {rows => <ForecastTable rows={rows} />}
      </QueryPanel>
      <TargetsPanel />
    </div>
  );
}
