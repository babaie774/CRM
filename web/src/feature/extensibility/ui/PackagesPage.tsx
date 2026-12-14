'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate } from '@/shared/utils/format';

import {
  CONTENT_LABELS,
  EXT_TEXT as TEXT,
  LIST_SEPARATOR,
} from '../constants/ext-text';
import { usePackagesPage } from '../hooks/useConfigHub';

import { ErrorLine, Facts, Hint } from './ext-ui';

/** Configuration packages with version checks (24.04, 24.09). */
export function PackagesPage() {
  const page = usePackagesPage();
  const coreVersion = page.packages[0]?.coreVersion;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.PACKAGES_TITLE} />
      <Hint>{TEXT.PACKAGES_HINT}</Hint>
      {coreVersion ? <Hint>{TEXT.CORE_VERSION(coreVersion)}</Hint> : null}
      {!page.canInstall ? <Hint>{TEXT.OWNER_ONLY}</Hint> : null}
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      <ErrorLine text={page.install.error} />
      <div className="grid gap-4 lg:grid-cols-2">
        {page.packages.map(item => {
          const isCurrent = item.installedVersion === item.version;
          return (
            <Panel key={item.key} title={item.name}>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap gap-1">
                  <Chip
                    label={
                      item.installedVersion
                        ? TEXT.INSTALLED(item.installedVersion)
                        : TEXT.NOT_INSTALLED
                    }
                    tone={item.installedVersion ? 'good' : 'neutral'}
                  />
                </div>
                <Facts
                  rows={[
                    [
                      TEXT.PACKAGE_VERSION,
                      <span key="v" dir="ltr">
                        {item.version}
                      </span>,
                    ],
                    [
                      TEXT.NEEDS_CORE,
                      <span key="c" dir="ltr">
                        {item.coreRange}
                      </span>,
                    ],
                    ...(item.installedAt
                      ? ([[TEXT.UPDATED, formatDate(item.installedAt)]] as [
                          string,
                          string,
                        ][])
                      : []),
                    ...Object.entries(item.contents)
                      .filter(([, names]) => names.length > 0)
                      .map(
                        ([kind, names]) =>
                          [
                            CONTENT_LABELS[kind] ?? kind,
                            names.join(LIST_SEPARATOR),
                          ] as [string, string]
                      ),
                  ]}
                />
                {item.blockers.length > 0 ? (
                  <div className="text-sm">
                    <p className="font-bold text-danger">{TEXT.BLOCKERS}</p>
                    <ul className="list-inside list-disc text-danger">
                      {item.blockers.map(blocker => (
                        <li key={blocker}>{blocker}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {page.canInstall && !isCurrent ? (
                  <div className="flex justify-end">
                    <Button
                      isBusy={page.install.isBusy}
                      disabled={item.blockers.length > 0}
                      onClick={() => page.install.run(item.key)}
                    >
                      {item.installedVersion ? TEXT.UPDATE : TEXT.INSTALL}
                    </Button>
                  </div>
                ) : null}
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
