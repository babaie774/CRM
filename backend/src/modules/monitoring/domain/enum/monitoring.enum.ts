/** Where an error event came from (16.17). */
export enum ErrorSource {
  SERVER = 'server',
  BROWSER = 'browser',
  /** A request slower than SLOW_REQUEST_MS. */
  SLOW = 'slow',
}
