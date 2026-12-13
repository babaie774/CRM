import { API_URL } from '../config/env';

import { ApiError } from './api-error';

/** The backend envelope (backend: base/response). `data` is flat. */
interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  message: string;
  data?: T;
  errorCode?: string;
}

const NETWORK_ERROR_MESSAGE = 'ارتباط با سرور برقرار نشد';
const NETWORK_ERROR_CODE = 'NETWORK_ERROR';

/** The one HTTP entry point of the panel. Features never call fetch directly. */
export async function apiGet<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0, NETWORK_ERROR_CODE);
  }

  const body = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok || !body?.success) {
    throw new ApiError(
      body?.message ?? NETWORK_ERROR_MESSAGE,
      response.status,
      body?.errorCode ?? NETWORK_ERROR_CODE
    );
  }
  return body.data as T;
}
