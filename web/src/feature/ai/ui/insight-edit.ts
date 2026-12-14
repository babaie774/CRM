import type { AiInsight, AiOutput } from '../hooks/types';

/** The field a person corrects for each kind of output. */
const MAIN_FIELD: Record<AiInsight['kind'], string> = {
  transcript: 'transcript',
  call_summary: 'summary',
  call_quality: 'advice',
  message_draft: 'text',
  report_answer: 'answer',
};

export const effectiveOutput = (insight: AiInsight): AiOutput =>
  insight.editedOutput ?? insight.output;

export const mainFieldOf = (insight: AiInsight): string =>
  MAIN_FIELD[insight.kind];

export interface NextStepValue {
  text: string;
  inDays: number;
}

export const nextStepOf = (output: AiOutput): NextStepValue | null => {
  const step = output.nextStep as Partial<NextStepValue> | null | undefined;
  return step?.text
    ? { text: step.text, inDays: Number(step.inDays ?? 1) }
    : null;
};
