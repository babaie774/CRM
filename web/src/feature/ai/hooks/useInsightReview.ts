'use client';

import { useInsightTaskMutation, useReviewInsightMutation } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

/** Accept, edit or reject an AI output, and make a task from a next step (14.09). */
export function useInsightReview() {
  return {
    review: mutationState(useReviewInsightMutation()),
    task: mutationState(useInsightTaskMutation()),
  };
}
