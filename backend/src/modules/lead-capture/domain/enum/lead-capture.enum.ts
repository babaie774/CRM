/** Whether a form asks for an optional field. */
export enum FormFieldMode {
  HIDDEN = 'hidden',
  OPTIONAL = 'optional',
  REQUIRED = 'required',
}

export enum FormSubmissionStatus {
  ACCEPTED = 'accepted',
  /** Honeypot filled or sent too fast (02.12). */
  SPAM = 'spam',
}
