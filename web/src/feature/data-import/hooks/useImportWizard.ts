'use client';

import { useState } from 'react';

import {
  importApi,
  useDeleteImportMutation,
  useImportPresetsQuery,
  useRefreshImports,
  type ImportJob,
  type ImportMoneyUnit,
  type ImportSource,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';

import {
  FIELD_LABELS,
  IMPORT_TEXT as TEXT,
  PROBLEM_LABELS,
  SKIP_LABELS,
  TOO_MANY_ROWS,
} from '../constants/import-text';
import {
  autoMap,
  chunks,
  readImportFile,
  reportCsv,
  type ImportTable,
} from '../utils/import-file';

export type WizardStep = 'file' | 'map' | 'check' | 'run' | 'done';

export interface FileChoice {
  source: ImportSource;
  target: string;
  moneyUnit: ImportMoneyUnit;
  isDuplicateAllowed: boolean;
  file: File;
}

const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : TEXT.FILE_BAD;

/** The import wizard (01.13, 16.07): file, columns, check, then batches. */
export function useImportWizard() {
  const session = useSession();
  const presets = useImportPresetsQuery();
  const refresh = useRefreshImports();
  const remover = useDeleteImportMutation();
  const [step, setStep] = useState<WizardStep>('file');
  const [choice, setChoice] = useState<FileChoice | null>(null);
  const [table, setTable] = useState<ImportTable | null>(null);
  const [mapping, setMapping] = useState<Record<string, number | null>>({});
  const [job, setJob] = useState<ImportJob | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [isPaused, setIsPaused] = useState(false);

  const target = presets.data?.targets.find(
    item => item.key === choice?.target
  );

  const guard = async (work: () => Promise<void>) => {
    setIsBusy(true);
    setError(undefined);
    try {
      await work();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setIsBusy(false);
    }
  };

  const readFile = (next: FileChoice) =>
    guard(async () => {
      const read = await readImportFile(next.file);
      const maxRows = presets.data?.maxRows ?? 0;
      if (!read.header.length || !read.rows.length) {
        throw new Error(TEXT.FILE_EMPTY);
      }
      if (maxRows && read.rows.length > maxRows) {
        throw new Error(TOO_MANY_ROWS(String(maxRows)));
      }
      const fields =
        presets.data?.targets.find(item => item.key === next.target)?.fields ??
        [];
      setChoice(next);
      setTable(read);
      setMapping(autoMap(read.header, fields));
      setStep('map');
    });

  const upload = () =>
    guard(async () => {
      if (!choice || !table) return;
      const created = await importApi.create({
        source: choice.source,
        target: choice.target,
        fileName: choice.file.name,
        header: table.header,
        mapping,
        moneyUnit: choice.moneyUnit,
        isDuplicateAllowed: choice.isDuplicateAllowed,
      });
      for (const part of chunks(table.rows, presets.data?.uploadChunk ?? 1)) {
        await importApi.addRows(created.id, part);
      }
      setJob(await importApi.check(created.id));
      setStep('check');
    });

  const runBatches = async (id: string) => {
    let current = await importApi.applyNext(id);
    setJob(current);
    while (current.status !== 'done') {
      current = await importApi.applyNext(id);
      setJob(current);
    }
    setStep('done');
    await refresh();
  };

  const apply = () => {
    if (!job) return;
    setStep('run');
    setIsPaused(false);
    guard(() => runBatches(job.id)).finally(() => setIsPaused(true));
  };

  const downloadReport = () =>
    guard(async () => {
      if (!job) return;
      const report = await importApi.report(job.id);
      const lines = [
        ...report.problems.map(item => [
          String(item.row),
          FIELD_LABELS[item.field] ?? item.field,
          PROBLEM_LABELS[item.problem],
        ]),
        ...report.skipped.map(item => [
          String(item.row),
          '',
          SKIP_LABELS[item.reason] ?? item.reason,
        ]),
      ].sort((a, b) => Number(a[0]) - Number(b[0]));
      const url = URL.createObjectURL(
        reportCsv([TEXT.REPORT_ROW, TEXT.REPORT_FIELD, TEXT.REPORT_REASON], lines)
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = `import-report-${job.id.slice(0, 8)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    });

  const restart = () => {
    setStep('file');
    setChoice(null);
    setTable(null);
    setJob(null);
    setError(undefined);
  };

  const missingRequired = (target?.fields ?? []).some(
    field => field.isRequired && mapping[field.key] == null
  );

  return {
    isManager: session.isManager,
    isLoading: presets.isPending,
    loadError: presets.error?.message,
    presets: presets.data,
    step,
    choice,
    table,
    target,
    mapping,
    setColumn: (key: string, column: number | null) =>
      setMapping(old => ({ ...old, [key]: column })),
    missingRequired,
    job,
    isBusy,
    isPaused: isPaused && step === 'run',
    error,
    readFile,
    upload: () => {
      if (!missingRequired) upload();
    },
    back: () => setStep('file'),
    cancel: () => {
      if (job) remover.mutate(job.id);
      restart();
    },
    apply,
    downloadReport,
    restart,
  };
}

export type ImportWizardState = ReturnType<typeof useImportWizard>;
