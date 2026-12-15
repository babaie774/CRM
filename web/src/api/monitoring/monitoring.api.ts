import { APP_VERSION } from '../config/env';
import { apiSend } from '../http/request';

export interface ClientErrorReport {
  message: string;
  stack?: string;
  path: string;
}

/** Sends a browser error to the tech team; never throws (16.17). */
export const reportClientError = async (
  report: ClientErrorReport
): Promise<void> => {
  try {
    await apiSend<null>('POST', '/public/client-errors', {
      ...report,
      appVersion: APP_VERSION,
    });
  } catch {
    // A failed report must not raise a second error.
  }
};

export { APP_VERSION };
