'use client';

import { Button } from '@/shared/components/base/Button';
import { Panel } from '@/shared/components/base/Panel';
import { SelectField } from '@/shared/components/base/Field';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { SECTION_LABELS } from '@/shared/constants/access-sections';
import { formatNumber } from '@/shared/utils/format';

import { DESK_TEXT as TEXT } from '../constants/desk-text';
import { useCustomerUsage } from '../hooks/useCustomerUsage';

import { ErrorLine, Facts } from './vendor-ui';

const HEALTH_GOOD = 70;
const HEALTH_WARN = 40;
const SECTIONS_SHOWN = 8;

const healthClass = (score: number): string => {
  if (score >= HEALTH_GOOD) return 'text-good';
  return score >= HEALTH_WARN ? 'text-warn' : 'text-danger';
};

const sectionName = (section: string): string =>
  SECTION_LABELS[section] ?? section;

/** Weekly active users, used and unused sections, setup and health (29.05). */
export function CustomerUsagePanel({ tenantId }: { tenantId: string }) {
  const page = useCustomerUsage(tenantId);
  const usage = page.usage;
  return (
    <Panel title={TEXT.USAGE}>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {usage ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="grid gap-3">
            <p className="text-sm">
              {TEXT.HEALTH}:{' '}
              <span
                className={`text-2xl font-bold ${healthClass(usage.healthScore)}`}
              >
                {formatNumber(usage.healthScore)}
              </span>
              {TEXT.HEALTH_MAX}
            </p>
            <Facts
              items={[
                [
                  TEXT.WEEKLY_USERS,
                  `${formatNumber(usage.weeklyActiveUsers)} / ${formatNumber(usage.userCount)}`,
                ],
                [
                  TEXT.PREVIOUS_USERS,
                  formatNumber(usage.previousWeeklyActiveUsers),
                ],
                [TEXT.SETUP, `${formatNumber(usage.setupPercent)}%`],
                [
                  TEXT.UNUSED,
                  usage.unusedSections.length
                    ? usage.unusedSections.map(sectionName).join('، ')
                    : TEXT.NONE,
                ],
              ]}
            />
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-48 flex-1">
                <SelectField
                  label={TEXT.OWNER}
                  placeholder={TEXT.NO_OWNER}
                  options={page.staff.map(member => ({
                    value: member.id,
                    label: member.fullName,
                  }))}
                  value={page.ownerId}
                  onChange={event => page.setOwnerId(event.target.value)}
                />
              </div>
              <Button isBusy={page.isSaving} onClick={page.saveOwner}>
                {TEXT.SAVE_OWNER}
              </Button>
            </div>
            <ErrorLine text={page.saveError} />
          </div>
          <div className="grid gap-3">
            <div>
              <h3 className="mb-1 text-sm font-bold">{TEXT.WEEKS}</h3>
              <ol className="grid grid-cols-4 gap-1 text-center text-xs sm:grid-cols-8">
                {usage.weeks.map(week => (
                  <li key={week.weekStart} className="rounded bg-page p-1">
                    <span className="block text-muted" dir="ltr">
                      {week.weekStart.slice(5)}
                    </span>
                    <span className="block text-base font-bold">
                      {formatNumber(week.activeUsers)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="mb-1 text-sm font-bold">{TEXT.SECTIONS}</h3>
              <ul className="text-sm">
                {usage.sections.slice(0, SECTIONS_SHOWN).map(item => (
                  <li key={item.section} className="flex justify-between gap-2">
                    <span>{sectionName(item.section)}</span>
                    <span className="text-muted">
                      {formatNumber(item.requests)} {TEXT.REQUESTS} ·{' '}
                      {formatNumber(item.users)} {TEXT.USERS}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </Panel>
  );
}
