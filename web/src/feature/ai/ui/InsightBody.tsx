'use client';

import { formatNumber } from '@/shared/utils/format';

import { AI_TEXT as TEXT } from '../constants/ai-text';
import type { AiInsight } from '../hooks/types';

import { numberOf, textOf } from './ai-ui';
import { effectiveOutput, nextStepOf } from './insight-edit';
import { COMMON_TEXT } from '@/shared/constants/common-text';

interface QualityScore {
  key: string;
  label: string;
  score: number;
  reason: string;
}

function Line({ label, value }: { label: string; value: string }) {
  return value ? (
    <p className="text-sm">
      <span className="font-bold">{`${label}: `}</span>
      {value}
    </p>
  ) : null;
}

/** What the model said (or the person's correction), by kind of output. */
export function InsightBody({ insight }: { insight: AiInsight }) {
  const output = effectiveOutput(insight);
  if (insight.kind === 'transcript') {
    return (
      <p className="text-sm leading-7 whitespace-pre-wrap">
        {textOf(output.transcript)}
      </p>
    );
  }
  if (insight.kind === 'call_summary') {
    const step = nextStepOf(output);
    return (
      <div className="flex flex-col gap-1">
        <Line label={TEXT.SUMMARY} value={textOf(output.summary)} />
        <Line label={TEXT.DECISION} value={textOf(output.decision)} />
        {step ? (
          <Line
            label={TEXT.NEXT_STEP}
            value={`${step.text} (${formatNumber(step.inDays)} ${TEXT.IN_DAYS})`}
          />
        ) : null}
      </div>
    );
  }
  if (insight.kind === 'call_quality') {
    const scores = (output.scores as QualityScore[] | undefined) ?? [];
    return (
      <div className="flex flex-col gap-2">
        <p className="text-lg font-bold">
          {`${TEXT.OVERALL}: ${COMMON_TEXT.PERCENT(formatNumber(numberOf(output.overall)))}`}
        </p>
        <ul className="flex flex-col gap-1 text-sm">
          {scores.map(item => (
            <li key={item.key}>
              <span className="font-bold">{`${item.label}: `}</span>
              {`${formatNumber(item.score)} ${TEXT.OF_TEN}`}
              {item.reason ? (
                <span className="text-muted">{`${TEXT.SEPARATOR}${item.reason}`}</span>
              ) : null}
            </li>
          ))}
        </ul>
        <Line label={TEXT.ADVICE} value={textOf(output.advice)} />
      </div>
    );
  }
  if (insight.kind === 'message_draft') {
    return <p className="text-sm whitespace-pre-wrap">{textOf(output.text)}</p>;
  }
  return (
    <div className="flex flex-col gap-1">
      <Line label={TEXT.QUESTION_LABEL} value={insight.question ?? ''} />
      <p className="text-sm whitespace-pre-wrap">{textOf(output.answer)}</p>
    </div>
  );
}
