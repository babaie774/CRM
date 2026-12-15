'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { IMPORT_TEXT as TEXT } from '../constants/import-text';
import { useImportWizard, type WizardStep } from '../hooks/useImportWizard';

import { CheckStep } from './CheckStep';
import { FileStep } from './FileStep';
import { ImportHistory } from './ImportHistory';
import { MappingStep } from './MappingStep';
import { RunStep } from './RunStep';

const stepTitles = (): Record<WizardStep, string> => ({
  file: TEXT.STEP_FILE,
  map: TEXT.STEP_MAP,
  check: TEXT.STEP_CHECK,
  run: TEXT.STEP_RUN,
  done: TEXT.STEP_RUN,
});

/** Moving from Didar, Payamgostar or Excel (01.13, 16.07). */
export function ImportPage() {
  const wizard = useImportWizard();
  if (!wizard.isManager) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title={TEXT.TITLE} />
        <p className="text-sm text-muted">{TEXT.MANAGERS_ONLY}</p>
      </div>
    );
  }
  const step = () => {
    if (wizard.isLoading) return <LoadingRows />;
    if (wizard.loadError) return <ErrorNote text={wizard.loadError} />;
    if (wizard.step === 'file') return <FileStep wizard={wizard} />;
    if (wizard.step === 'map') return <MappingStep wizard={wizard} />;
    if (wizard.step === 'check') return <CheckStep wizard={wizard} />;
    return <RunStep wizard={wizard} />;
  };
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <Panel title={stepTitles()[wizard.step]}>{step()}</Panel>
      <ImportHistory />
    </div>
  );
}
