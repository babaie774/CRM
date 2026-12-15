import { FastifyReply, FastifyRequest } from 'fastify';

import {
  PORTAL_ACCESS_COOKIE,
  PORTAL_REFRESH_COOKIE,
  PORTAL_REFRESH_COOKIE_PATH,
  PORTAL_USER_AGENT_MAX_LENGTH,
} from '../../domain/constant';
import { PortalClient, PortalTokens } from '../../use-case/service';

export const portalClient = (request: FastifyRequest): PortalClient => ({
  userAgent:
    request.headers['user-agent']?.slice(0, PORTAL_USER_AGENT_MAX_LENGTH) ??
    null,
  ipAddress: request.ip ?? null,
});

/** httpOnly cookies; the refresh cookie only travels to the portal auth routes. */
export const setPortalCookies = (
  reply: FastifyReply,
  tokens: PortalTokens,
  isSecure: boolean
): void => {
  const base = { httpOnly: true, secure: isSecure, sameSite: 'lax' as const };
  reply.setCookie(PORTAL_ACCESS_COOKIE, tokens.accessToken, {
    ...base,
    path: '/',
    maxAge: tokens.accessTtlSeconds,
  });
  reply.setCookie(PORTAL_REFRESH_COOKIE, tokens.refreshToken, {
    ...base,
    path: PORTAL_REFRESH_COOKIE_PATH,
    maxAge: tokens.refreshTtlSeconds,
  });
};

export const clearPortalCookies = (reply: FastifyReply): void => {
  reply.clearCookie(PORTAL_ACCESS_COOKIE, { path: '/' });
  reply.clearCookie(PORTAL_REFRESH_COOKIE, {
    path: PORTAL_REFRESH_COOKIE_PATH,
  });
};
