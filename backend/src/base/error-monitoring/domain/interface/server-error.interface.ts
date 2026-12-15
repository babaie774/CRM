export const SERVER_ERROR_EVENT = 'monitoring.server_error';

/** An unhandled error that answered 500; a monitoring module may keep it (16.17). */
export interface ServerErrorEvent {
  message: string;
  stack: string | null;
  method: string;
  /** The route pattern, such as /api/contacts/:id, so errors group well. */
  route: string;
}
