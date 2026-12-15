export enum CallDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound',
}

export enum CallStatus {
  /** Click to call sent to the phone system, not ringing yet (06.03). */
  DIALING = 'dialing',
  RINGING = 'ringing',
  ANSWERED = 'answered',
  /** Hung up after an answer. */
  ENDED = 'ended',
  /** Hung up before an answer; inbound ones go to the follow-up queue (06.05). */
  MISSED = 'missed',
  /** The phone system refused the dial request. */
  FAILED = 'failed',
}

/** Standard call results (06.07). */
export enum CallOutcome {
  NO_ANSWER = 'no_answer',
  WRONG_NUMBER = 'wrong_number',
  CONSULTED = 'consulted',
  NEEDS_FOLLOW_UP = 'needs_follow_up',
  PURCHASE = 'purchase',
}

/** What the phone system reports (06.02). */
export enum CallEventType {
  RINGING = 'ringing',
  ANSWERED = 'answered',
  HANGUP = 'hangup',
  RECORDING = 'recording',
}
