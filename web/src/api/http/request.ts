import { API_URL } from '../config/env';

import { ApiError } from './api-error';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { getLocaleSettings } from '@/shared/i18n/locale-state';

/** The backend answers messages in this language (base/i18n LOCALE_HEADER). */
const LOCALE_HEADER = 'x-crm-locale';

/** The backend envelope (backend: base/response). `data` is flat. */
interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  message: string;
  data?: T;
  errorCode?: string;
  total?: number;
  page?: number;
  limit?: number;
}

export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  form?: FormData;
  query?: QueryParams;
  headers?: Record<string, string>;
}

const NETWORK_ERROR_CODE = 'NETWORK_ERROR';
const UNAUTHORIZED = 401;
/** Staff and portal customers have separate sessions and refresh routes. */
const PORTAL_PATH_PREFIX = '/portal/';
const SESSION_KINDS = {
  staff: { refreshPath: '/auth/refresh', authPrefix: '/auth/' },
  portal: { refreshPath: '/portal/auth/refresh', authPrefix: '/portal/auth/' },
} as const;
type SessionKind = keyof typeof SESSION_KINDS;

const sessionKind = (path: string): SessionKind =>
  path.startsWith(PORTAL_PATH_PREFIX) ? 'portal' : 'staff';

const buildUrl = (path: string, query?: QueryParams): string => {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '')
      params.set(key, String(value));
  });
  const search = params.toString();
  return `${API_URL}${path}${search ? `?${search}` : ''}`;
};

async function send<T>(
  path: string,
  options: RequestOptions
): Promise<{ response: Response; body: ApiEnvelope<T> | null }> {
  const hasBody = options.body !== undefined;
  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        [LOCALE_HEADER]: getLocaleSettings().locale,
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
      body:
        options.form ?? (hasBody ? JSON.stringify(options.body) : undefined),
      credentials: 'include',
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(COMMON_TEXT.NETWORK_ERROR, 0, NETWORK_ERROR_CODE);
  }
  const body = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null;
  return { response, body };
}

const refreshing: Partial<Record<SessionKind, Promise<boolean>>> = {};

/** One refresh at a time per session; parallel 401s wait for the same attempt. */
const refreshSession = (kind: SessionKind): Promise<boolean> => {
  refreshing[kind] ??= send<unknown>(SESSION_KINDS[kind].refreshPath, {
    method: 'POST',
  })
    .then(({ response }) => response.ok)
    .catch(() => false)
    .finally(() => {
      delete refreshing[kind];
    });
  return refreshing[kind];
};

async function request<T>(
  path: string,
  options: RequestOptions
): Promise<ApiEnvelope<T>> {
  let result = await send<T>(path, options);
  const kind = sessionKind(path);
  const canRefresh =
    result.response.status === UNAUTHORIZED &&
    !path.startsWith(SESSION_KINDS[kind].authPrefix);
  if (canRefresh && (await refreshSession(kind))) {
    result = await send<T>(path, options);
  }
  const { response, body } = result;
  if (!response.ok || !body?.success) {
    throw new ApiError(
      body?.message ?? COMMON_TEXT.NETWORK_ERROR,
      response.status,
      body?.errorCode ?? NETWORK_ERROR_CODE
    );
  }
  return body;
}

/** The one HTTP entry point of the panel. Features never call fetch directly. */
export async function apiGet<T>(path: string, query?: QueryParams): Promise<T> {
  const body = await request<T>(path, { query });
  return body.data as T;
}

export async function apiPage<T>(
  path: string,
  query?: QueryParams
): Promise<PageResult<T>> {
  const body = await request<T[]>(path, { query });
  return {
    items: body.data ?? [],
    total: body.total ?? 0,
    page: body.page ?? 1,
    limit: body.limit ?? 0,
  };
}

export async function apiSend<T>(
  method: Exclude<HttpMethod, 'GET'>,
  path: string,
  body?: unknown
): Promise<T> {
  const envelope = await request<T>(path, { method, body });
  return envelope.data as T;
}

/**
 * A change sent with an Idempotency-Key: sent again with the same key, the
 * server answers the first result and saves nothing twice (15.14).
 */
export async function apiSendKeyed<T>(
  method: Exclude<HttpMethod, 'GET'>,
  path: string,
  body: unknown,
  key: string
): Promise<T> {
  const envelope = await request<T>(path, {
    method,
    body,
    headers: { 'Idempotency-Key': key },
  });
  return envelope.data as T;
}

/** Sends one file as multipart; the browser sets the boundary header. */
export async function apiUpload<T>(
  path: string,
  file: File,
  query?: QueryParams
): Promise<T> {
  const form = new FormData();
  form.append('file', file);
  const envelope = await request<T>(path, { method: 'POST', form, query });
  return envelope.data as T;
}

/**
 * A file answer (for example CSV) of a POST that changes state, so it can't be
 * a plain link. Errors still come as the JSON envelope.
 */
export async function apiDownload(path: string): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method: 'POST',
      headers: { [LOCALE_HEADER]: getLocaleSettings().locale },
      credentials: 'include',
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(COMMON_TEXT.NETWORK_ERROR, 0, NETWORK_ERROR_CODE);
  }
  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => null)) as ApiEnvelope<unknown> | null;
    throw new ApiError(
      body?.message ?? COMMON_TEXT.NETWORK_ERROR,
      response.status,
      body?.errorCode ?? NETWORK_ERROR_CODE
    );
  }
  return response.blob();
}

/** A same-origin link the browser opens with the session cookie. */
export const apiUrl = (path: string, query?: QueryParams): string =>
  buildUrl(path, query);

/** A plain JSON answer that is not the envelope, such as the public API spec. */
export async function apiRaw<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path), { cache: 'no-store' });
  } catch {
    throw new ApiError(COMMON_TEXT.NETWORK_ERROR, 0, NETWORK_ERROR_CODE);
  }
  if (!response.ok) {
    throw new ApiError(
      COMMON_TEXT.NETWORK_ERROR,
      response.status,
      NETWORK_ERROR_CODE
    );
  }
  return (await response.json()) as T;
}

export interface TryResult {
  status: number;
  durationMs: number;
  headers: Record<string, string>;
  body: unknown;
}

/**
 * One call to the public API with an API key and no session cookie, for
 * the developer docs' "try it" (16.15). Any status is a result, not an error.
 */
export async function apiTry(
  method: HttpMethod,
  path: string,
  apiKey: string,
  body?: unknown
): Promise<TryResult> {
  const started = performance.now();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        'x-api-key': apiKey,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'omit',
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(COMMON_TEXT.NETWORK_ERROR, 0, NETWORK_ERROR_CODE);
  }
  const headers: Record<string, string> = {};
  response.headers.forEach((value, name) => {
    if (name.startsWith('x-ratelimit') || name === 'retry-after')
      headers[name] = value;
  });
  return {
    status: response.status,
    durationMs: Math.round(performance.now() - started),
    headers,
    body: await response.json().catch(() => null),
  };
}
