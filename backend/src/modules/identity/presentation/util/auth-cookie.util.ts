import {
  REFRESH_TOKEN_COOKIE_PATH,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from '@modules/base/auth/domain/constant';

import { FastifyReply } from 'fastify';

import { IssuedTokens } from '../../use-case/service';

/** Puts the issued tokens into http-only cookies (login, refresh, support entry). */
export const writeAuthCookies = (
  reply: FastifyReply,
  issued: IssuedTokens,
  isSecure: boolean
): void => {
  const base = { httpOnly: true, secure: isSecure, sameSite: 'lax' as const };
  reply.setCookie(ACCESS_TOKEN_COOKIE, issued.accessToken, {
    ...base,
    path: '/',
    maxAge: issued.accessTtlSeconds,
  });
  reply.setCookie(REFRESH_TOKEN_COOKIE, issued.refreshToken, {
    ...base,
    path: REFRESH_TOKEN_COOKIE_PATH,
    maxAge: issued.refreshTtlSeconds,
  });
};
