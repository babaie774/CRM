import { normalizePhone } from '@modules/base/core/domain/util';

import { BotQuestion } from '../entity';
import { BotField } from '../enum';

const IRAN_MOBILE = /^09\d{9}$/;

export interface BotTurn {
  /** Index of the question to ask next; equal to the length when done. */
  step: number;
  answers: Record<string, string>;
  /** The answer was not usable; ask the same question again. */
  isRetry: boolean;
  isDone: boolean;
}

/**
 * One chatbot turn (25.03): the visitor's text answers the current
 * question. A phone answer must be an Iranian mobile; other answers are
 * kept as written.
 */
export const answerBot = (
  questions: BotQuestion[],
  step: number,
  answers: Record<string, string>,
  text: string
): BotTurn => {
  const question = questions[step];
  if (!question) {
    return { step, answers, isRetry: false, isDone: true };
  }
  const value =
    question.field === BotField.PHONE
      ? normalizePhone(text.trim())
      : text.trim();
  if (question.field === BotField.PHONE && !IRAN_MOBILE.test(value)) {
    return { step, answers, isRetry: true, isDone: false };
  }
  const next = step + 1;
  return {
    step: next,
    answers: { ...answers, [question.field]: value },
    isRetry: false,
    isDone: next >= questions.length,
  };
};

export const isMobile = (value: string | null): value is string =>
  Boolean(value && IRAN_MOBILE.test(value));
