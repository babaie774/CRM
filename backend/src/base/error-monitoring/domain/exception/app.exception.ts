import {
  ERROR_MESSAGES,
  HTTP_STATUS_BAD_REQUEST,
  HTTP_STATUS_CONFLICT,
  HTTP_STATUS_FORBIDDEN,
  HTTP_STATUS_INTERNAL_ERROR,
  HTTP_STATUS_NOT_FOUND,
  HTTP_STATUS_TOO_MANY_REQUESTS,
  HTTP_STATUS_UNAUTHORIZED,
} from '../constant';
import { ErrorCode } from '../enum';

/**
 * The only error type that domain, use-case and infra throw (.cursorrules
 * 17.6). The exception filter in presentation maps it to HTTP.
 */
export class AppException extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly statusCode: number = HTTP_STATUS_INTERNAL_ERROR
  ) {
    super(message);
    this.name = 'AppException';
  }

  static badRequest(
    message: string = ERROR_MESSAGES.BAD_REQUEST
  ): AppException {
    return new AppException(
      ErrorCode.BAD_REQUEST,
      message,
      HTTP_STATUS_BAD_REQUEST
    );
  }

  static unauthorized(
    message: string = ERROR_MESSAGES.UNAUTHORIZED
  ): AppException {
    return new AppException(
      ErrorCode.UNAUTHORIZED,
      message,
      HTTP_STATUS_UNAUTHORIZED
    );
  }

  static forbidden(message: string = ERROR_MESSAGES.FORBIDDEN): AppException {
    return new AppException(
      ErrorCode.FORBIDDEN,
      message,
      HTTP_STATUS_FORBIDDEN
    );
  }

  static notFound(message: string = ERROR_MESSAGES.NOT_FOUND): AppException {
    return new AppException(
      ErrorCode.NOT_FOUND,
      message,
      HTTP_STATUS_NOT_FOUND
    );
  }

  static conflict(message: string = ERROR_MESSAGES.CONFLICT): AppException {
    return new AppException(ErrorCode.CONFLICT, message, HTTP_STATUS_CONFLICT);
  }

  static tooManyRequests(
    message: string = ERROR_MESSAGES.TOO_MANY_REQUESTS
  ): AppException {
    return new AppException(
      ErrorCode.TOO_MANY_REQUESTS,
      message,
      HTTP_STATUS_TOO_MANY_REQUESTS
    );
  }

  /** Every route but sign-in and the license page, while the license is not valid. */
  static licenseRequired(message: string): AppException {
    return new AppException(
      ErrorCode.LICENSE_REQUIRED,
      message,
      HTTP_STATUS_FORBIDDEN
    );
  }

  /** Sign-in needs the second step: the 6-digit code of the authenticator app (12.09). */
  static twoFactorRequired(message: string): AppException {
    return new AppException(
      ErrorCode.TWO_FACTOR_REQUIRED,
      message,
      HTTP_STATUS_UNAUTHORIZED
    );
  }
}
