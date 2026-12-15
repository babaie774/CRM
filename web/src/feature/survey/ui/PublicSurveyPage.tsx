'use client';

import { useState, type FormEvent } from 'react';

import { TextAreaField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { SCORE_VALUES, SURVEY_TEXT as TEXT } from '../constants/survey-text';
import { usePublicSurvey } from '../hooks/useSurvey';

/** The customer's one-question form from the SMS link (20.11). */
export function PublicSurveyPage({ token }: { token: string }) {
  const page = usePublicSurvey(token);
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState('');

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !page.survey)
    return <ErrorNote text={TEXT.PUBLIC_NOT_FOUND} />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!score) return;
    page.answer.run({ score, comment: comment.trim() || null });
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-bold">
        {TEXT.PUBLIC_TITLE(page.survey.businessName)}
      </h1>
      {page.survey.isAnswered ? (
        <p role="status" className="text-sm">
          {TEXT.PUBLIC_THANKS}
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-bold">
              {TEXT.PUBLIC_QUESTION}
            </legend>
            <div className="flex flex-wrap gap-2">
              {SCORE_VALUES.map(value => (
                <label
                  key={value}
                  className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border border-line px-3 text-lg font-bold has-checked:border-accent has-checked:bg-accent has-checked:text-surface has-focus-visible:outline-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio"
                    name="score"
                    value={value}
                    checked={score === value}
                    onChange={() => setScore(value)}
                    className="sr-only"
                    aria-label={TEXT.PUBLIC_SCORE(formatNumber(value))}
                    required
                  />
                  {formatNumber(value)}
                </label>
              ))}
            </div>
            <p className="flex justify-between text-xs text-muted">
              <span>{TEXT.LOW}</span>
              <span>{TEXT.HIGH}</span>
            </p>
          </fieldset>
          <TextAreaField
            label={TEXT.PUBLIC_COMMENT}
            rows={3}
            maxLength={1000}
            value={comment}
            onChange={event => setComment(event.target.value)}
          />
          <FormFooter
            label={TEXT.PUBLIC_SEND}
            isSaving={page.answer.isBusy}
            error={page.answer.error}
          />
        </form>
      )}
    </div>
  );
}
