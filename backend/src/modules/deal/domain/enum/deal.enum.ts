export enum DealStatus {
  OPEN = 'open',
  WON = 'won',
  LOST = 'lost',
}

export enum DealHistoryAction {
  CREATED = 'created',
  MOVED = 'moved',
  WON = 'won',
  LOST = 'lost',
  REOPENED = 'reopened',
}

/** Fields a stage can require before a deal enters it (05.09). */
export enum DealRequiredField {
  VALUE = 'value',
  EXPECTED_CLOSE_DATE = 'expectedCloseDate',
  PROBABILITY = 'probability',
  NOTES = 'notes',
  COMPETITORS = 'competitors',
}

export enum DealSortField {
  CREATED_AT = 'createdAt',
  VALUE = 'value',
  EXPECTED_CLOSE_DATE = 'expectedCloseDate',
  STAGE_ENTERED_AT = 'stageEnteredAt',
  TITLE = 'title',
}
