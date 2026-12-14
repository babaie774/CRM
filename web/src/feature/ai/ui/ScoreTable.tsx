'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { DataTable } from '@/shared/components/base/DataTable';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { AI_TEXT as TEXT, READINESS_LABELS } from '../constants/ai-text';
import type { AiEvidence, AiScoredItem } from '../hooks/types';

import { linkClass, tableShellClass } from './ai-ui';

interface ScoreTableProps {
  caption: string;
  scoreLabel: string;
  items: AiScoredItem[];
  isLoading: boolean;
  emptyText: string;
  hrefOf: (id: string) => string;
  onDraft: (item: AiScoredItem) => void;
}

const factorText = (factor: AiEvidence) =>
  `${factor.label}: ${READINESS_LABELS[factor.value] ?? factor.value}`;

/** Scored leads or deals with the reasons, and a message draft per row. */
export function ScoreTable(props: ScoreTableProps) {
  return (
    <div className={tableShellClass}>
      {props.isLoading ? <LoadingRows /> : null}
      {!props.isLoading && props.items.length === 0 ? (
        <EmptyState text={props.emptyText} />
      ) : null}
      {props.items.length > 0 ? (
        <DataTable
          caption={props.caption}
          heads={[
            TEXT.TITLE,
            props.scoreLabel,
            TEXT.OWNER,
            TEXT.REASONS,
            TEXT.DRAFT,
          ]}
          rows={props.items.map(item => ({
            key: item.id,
            cells: [
              <Link
                key="title"
                href={props.hrefOf(item.id)}
                className={linkClass}
              >
                {item.title}
              </Link>,
              <span key="score" className="font-bold">
                {formatNumber(item.score)}
              </span>,
              item.ownerName ?? TEXT.NO_VALUE,
              <span
                key="reasons"
                className="text-xs whitespace-normal text-muted"
              >
                {item.factors.map(factorText).join(TEXT.SEPARATOR)}
              </span>,
              <Button
                key="draft"
                variant="secondary"
                aria-label={`${TEXT.DRAFT} ${item.title}`}
                onClick={() => props.onDraft(item)}
              >
                {TEXT.DRAFT}
              </Button>,
            ],
          }))}
        />
      ) : null}
    </div>
  );
}
