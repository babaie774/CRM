import { DealHistory } from '../../domain/entity';
import { DealHistoryAction } from '../../domain/enum';

/** The first history line of a deal made outside the screen (import, setup). */
export const createdHistory = (
  dealId: string,
  stageId: string,
  actorUserId: string
): Partial<DealHistory> => ({
  dealId,
  action: DealHistoryAction.CREATED,
  fromStageId: null,
  toStageId: stageId,
  secondsInStage: null,
  reason: null,
  actorUserId,
});
