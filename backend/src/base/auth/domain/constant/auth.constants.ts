export const ACCESS_TOKEN_COOKIE = 'crm_access';
export const REFRESH_TOKEN_COOKIE = 'crm_refresh';
export const REFRESH_TOKEN_COOKIE_PATH = '/api/auth';
export const IS_PUBLIC_ROUTE_KEY = 'isPublicRoute';
export const ROUTE_ROLES_KEY = 'routeRoles';
export const ROUTE_PACKAGE_KEY = 'routePackage';
/** Cloud-only routes (vendor panel, billing) and routes only a customer's own server has (23.14). */
export const ROUTE_DEPLOYMENT_KEY = 'routeDeployment';
export const BEARER_PREFIX = 'Bearer ';
/** Header an external system sends its API key in (16.04). */
export const API_KEY_HEADER = 'x-api-key';
/** Methods a read-only API key may call. */
export const RATE_LIMIT_HEADER = 'x-ratelimit-limit';
export const RATE_REMAINING_HEADER = 'x-ratelimit-remaining';
export const RATE_RESET_HEADER = 'x-ratelimit-reset';
export const RETRY_AFTER_HEADER = 'retry-after';
export const API_KEY_READ_METHODS: readonly string[] = ['GET', 'HEAD'];
