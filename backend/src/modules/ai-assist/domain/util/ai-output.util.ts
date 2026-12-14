import {
  LABEL_MAX_LENGTH,
  MAX_NEXT_STEP_DAYS,
  MAX_QUALITY_SCORE,
  TEXT_MAX_LENGTH,
} from '../constant/ai.constants';
import type {
  AiOutput,
  Evidence,
  NextStep,
  QualityCriterion,
} from '../interface/ai.types';

const MAX_EVIDENCE = 12;
const PERCENT = 100;

export const text = (value: unknown, max = TEXT_MAX_LENGTH): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const num = (value: unknown): number | null => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const asList = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' && item !== null
      )
    : [];

/** The model's evidence list, cleaned: short labels, no empty quotes. */
export const evidenceOf = (data: AiOutput): Evidence[] =>
  asList(data.evidence)
    .map(item => ({
      label: text(item.label, LABEL_MAX_LENGTH),
      value: text(item.value),
    }))
    .filter(item => item.value)
    .slice(0, MAX_EVIDENCE);

const nextStepOf = (value: unknown): NextStep | null => {
  if (typeof value !== 'object' || value === null) return null;
  const step = value as Record<string, unknown>;
  const stepText = text(step.text);
  if (!stepText) return null;
  const days = num(step.inDays) ?? 1;
  return {
    text: stepText,
    inDays: Math.round(clamp(days, 0, MAX_NEXT_STEP_DAYS)),
  };
};

/** Summary, the customer's decision and a next step (14.02, 14.03). */
export const toSummary = (data: AiOutput): AiOutput => ({
  summary: text(data.summary),
  decision: text(data.decision),
  nextStep: nextStepOf(data.nextStep),
});

/** Scores per criterion the business set, and a weighted total out of 100 (14.04). */
export const toQuality = (
  data: AiOutput,
  criteria: QualityCriterion[]
): { output: AiOutput; evidence: Evidence[] } => {
  const given = new Map(
    asList(data.scores).map(item => [text(item.key, LABEL_MAX_LENGTH), item])
  );
  const scores = criteria.map(criterion => {
    const item = given.get(criterion.key) ?? {};
    return {
      key: criterion.key,
      label: criterion.label,
      weight: criterion.weight,
      score: clamp(Math.round(num(item.score) ?? 0), 0, MAX_QUALITY_SCORE),
      reason: text(item.reason),
      quote: text(item.quote),
    };
  });
  const weights = scores.reduce((sum, item) => sum + item.weight, 0) || 1;
  const overall = Math.round(
    (scores.reduce((sum, item) => sum + item.score * item.weight, 0) /
      (weights * MAX_QUALITY_SCORE)) *
      PERCENT
  );
  return {
    output: { scores, overall, advice: text(data.advice) },
    evidence: scores
      .filter(item => item.quote)
      .map(item => ({ label: item.label, value: item.quote })),
  };
};

export const toDraft = (data: AiOutput): AiOutput => ({
  text: text(data.text),
});

export const toAnswer = (data: AiOutput): AiOutput => ({
  answer: text(data.answer),
});

/** The text of an output that a search or a reader looks at first. */
export const mainText = (output: AiOutput): string =>
  [output.transcript, output.summary, output.text, output.answer]
    .map(value => text(value))
    .find(Boolean) ?? '';
