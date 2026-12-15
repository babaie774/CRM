/** Where the file came from; picks no hidden behaviour, only the label and hints (16.07). */
export enum ImportSource {
  DIDAR = 'didar',
  PAYAMGOSTAR = 'payamgostar',
  EXCEL = 'excel',
  OTHER = 'other',
}

export enum ImportJobStatus {
  /** Rows are still being sent in parts. */
  UPLOADING = 'uploading',
  /** Checked; waiting for the user to start. */
  CHECKED = 'checked',
  RUNNING = 'running',
  DONE = 'done',
}

/** Amounts in the file: tomans as stored here, or rials (divided by 10). */
export enum ImportMoneyUnit {
  TOMAN = 'toman',
  RIAL = 'rial',
}

/** Why a cell was refused while checking. */
export enum ImportProblem {
  REQUIRED = 'required',
  PHONE = 'phone',
  EMAIL = 'email',
  NUMBER = 'number',
  DATE = 'date',
  TOO_LONG = 'too_long',
}
