import { Deal, PipelineStage } from '../entity';
import { DealRequiredField } from '../enum';

const MS_IN_DAY = 86_400_000;

const isFilled = (deal: Deal, field: DealRequiredField): boolean => {
  switch (field) {
    case DealRequiredField.VALUE:
      return deal.value !== null && deal.value > 0;
    case DealRequiredField.EXPECTED_CLOSE_DATE:
      return Boolean(deal.expectedCloseDate);
    case DealRequiredField.PROBABILITY:
      return deal.probability !== null;
    case DealRequiredField.NOTES:
      return Boolean(deal.notes?.trim());
    case DealRequiredField.COMPETITORS:
      return deal.competitors.length > 0;
    default:
      return true;
  }
};

/** Fields the target stage needs that the deal still lacks (05.09). */
export const missingRequiredFields = (
  deal: Deal,
  stage: PipelineStage
): DealRequiredField[] =>
  stage.requiredFields.filter(field => !isFilled(deal, field));

/** Whole days since the deal entered its stage (05.10). */
export const daysInStage = (deal: Deal, now: Date): number =>
  Math.floor((now.getTime() - deal.stageEnteredAt.getTime()) / MS_IN_DAY);

/** Days since the last move, edit or activity. */
export const daysIdle = (deal: Deal, now: Date): number => {
  const last = Math.max(
    deal.stageEnteredAt.getTime(),
    deal.lastActivityAt.getTime()
  );
  return Math.floor((now.getTime() - last) / MS_IN_DAY);
};

/** An open deal with no progress for longer than its stage allows (05.14). */
export const isStaleDeal = (
  deal: Deal,
  stage: PipelineStage | undefined,
  now: Date
): boolean =>
  Boolean(stage?.staleDays) && daysIdle(deal, now) >= (stage?.staleDays ?? 0);

/** Hand-set probability wins; otherwise the stage default (05.07). */
export const effectiveProbability = (
  deal: Deal,
  stage: PipelineStage | undefined
): number => deal.probability ?? stage?.probability ?? 0;

/** Value x probability, rounded to rials. */
export const weightedValue = (
  deal: Deal,
  stage: PipelineStage | undefined
): number =>
  Math.round(((deal.value ?? 0) * effectiveProbability(deal, stage)) / 100);
