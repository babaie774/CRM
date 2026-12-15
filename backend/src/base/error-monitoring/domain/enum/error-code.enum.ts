export enum ErrorCode {
  BAD_REQUEST = 'BAD_REQUEST',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  TOO_MANY_REQUESTS = 'TOO_MANY_REQUESTS',
  VALIDATION_FAILED = 'VALIDATION_FAILED',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  /** A customer's own server has no valid license (23.13). */
  LICENSE_REQUIRED = 'LICENSE_REQUIRED',
  /** Password was right; the user must also send the code of their authenticator app (12.09). */
  TWO_FACTOR_REQUIRED = 'TWO_FACTOR_REQUIRED',
}
