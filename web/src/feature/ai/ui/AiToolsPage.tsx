'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote } from '@/shared/components/base/StateViews';

import { AI_PATHS, AI_TEXT as TEXT } from '../constants/ai-text';
import { useAiTools } from '../hooks/useAiTools';

import { AskPanel } from './AskPanel';
import { Hint, linkClass } from './ai-ui';
import { DraftForm } from './DraftForm';
import { ScoreTable } from './ScoreTable';
import { TranscriptSearch } from './TranscriptSearch';

interface DraftTarget {
  kind: 'lead' | 'deal';
  id: string;
  title: string;
}

/** Where to look first, drafts, questions and transcript search (section 14). */
export function AiToolsPage() {
  const tools = useAiTools();
  const [target, setTarget] = useState<DraftTarget | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TOOLS_TITLE}
        actions={
          tools.isManager ? (
            <Link href={AI_PATHS.settings} className={linkClass}>
              {TEXT.SETTINGS_LINK}
            </Link>
          ) : null
        }
      />
      {tools.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      <Panel title={TEXT.PRIORITY}>
        <div className="flex flex-col gap-2">
          <Hint>{TEXT.PRIORITY_HINT}</Hint>
          <ScoreTable
            caption={TEXT.PRIORITY}
            scoreLabel={TEXT.SCORE}
            items={tools.priority}
            isLoading={tools.isPriorityLoading}
            emptyText={TEXT.PRIORITY_EMPTY}
            hrefOf={AI_PATHS.leadOf}
            onDraft={item => setTarget({ kind: 'lead', ...item })}
          />
        </div>
      </Panel>
      <Panel title={TEXT.RISK}>
        <div className="flex flex-col gap-2">
          <Hint>{TEXT.RISK_HINT}</Hint>
          <ScoreTable
            caption={TEXT.RISK}
            scoreLabel={TEXT.RISK_SCORE}
            items={tools.risk}
            isLoading={tools.isRiskLoading}
            emptyText={TEXT.RISK_EMPTY}
            hrefOf={AI_PATHS.dealOf}
            onDraft={item => setTarget({ kind: 'deal', ...item })}
          />
        </div>
      </Panel>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {tools.isManager ? <AskPanel ask={tools.ask} /> : null}
        <TranscriptSearch tools={tools} />
      </div>
      <Modal
        title={
          target ? `${TEXT.DRAFT}${TEXT.SEPARATOR}${target.title}` : TEXT.DRAFT
        }
        isOpen={Boolean(target)}
        onClose={() => setTarget(null)}
      >
        {target ? (
          <DraftForm key={target.id} subject={target} draft={tools.draft} />
        ) : null}
      </Modal>
    </div>
  );
}
