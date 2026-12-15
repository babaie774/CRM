export enum RoutingStrategy {
  /** Each new lead to the next expert in turn (03.02). */
  ROUND_ROBIN = 'round_robin',
  /** To the expert with the fewest open leads (03.03). */
  LEAST_LOADED = 'least_loaded',
}

/** Lead facts a scoring rule can look at (04.08). */
export enum ScoreField {
  SOURCE = 'source',
  CHANNEL = 'channel',
  CAMPAIGN = 'campaign',
  CITY = 'city',
  TOPIC = 'topic',
  READINESS = 'readiness',
  TIMEFRAME = 'timeframe',
  QUALITY = 'quality',
  HAS_NEED = 'has_need',
  INTEREST_COUNT = 'interest_count',
  BUDGET = 'budget',
}

export enum ScoreOperator {
  /** Text fields: equal, case ignored. */
  EQUALS = 'equals',
  /** Number fields: at least the value. */
  AT_LEAST = 'at_least',
  /** Any value present (has_need: true). */
  IS_SET = 'is_set',
}
