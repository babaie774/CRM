/** Deal fields a pipeline stage needs, so the deal module can check a move (11.08). */
export interface CustomFieldStagePort {
  /** Labels of the deal's empty fields that this stage requires. */
  missingForStage(dealId: string | null, stageId: string): Promise<string[]>;
}

export const CUSTOM_FIELD_STAGE_PORT = Symbol('CUSTOM_FIELD_STAGE_PORT');
