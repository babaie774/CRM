import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  requestLocale,
  translateMessage,
} from '@modules/base/i18n/domain/util';
import { ErrorResponseFactory } from '@modules/base/response/use-case/factory';

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';

import { ERROR_MESSAGES } from '../../domain/constant';
import { ErrorCode } from '../../domain/enum';

interface MappedError {
  status: number;
  errorCode: string;
  message: string;
  errors?: string[];
}

const HTTP_STATUS_ERROR_CODES: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ErrorCode.VALIDATION_FAILED,
  [HttpStatus.UNAUTHORIZED]: ErrorCode.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ErrorCode.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ErrorCode.NOT_FOUND,
  [HttpStatus.CONFLICT]: ErrorCode.CONFLICT,
  [HttpStatus.TOO_MANY_REQUESTS]: ErrorCode.TOO_MANY_REQUESTS,
  [HttpStatus.SERVICE_UNAVAILABLE]: ErrorCode.SERVICE_UNAVAILABLE,
};

const readValidationErrors = (
  exception: HttpException
): string[] | undefined => {
  const body = exception.getResponse();
  if (typeof body !== 'object' || body === null || !('message' in body)) {
    return undefined;
  }
  return Array.isArray(body.message) ? body.message.map(String) : undefined;
};

/** Maps every error to the error envelope. Internal details never reach the client. */
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const reply = http.getResponse<FastifyReply>();
    const request = http.getRequest<FastifyRequest | undefined>();
    const mapped = this.mapError(exception);
    mapped.message = translateMessage(
      mapped.message,
      request?.headers ? requestLocale(request.headers) : ''
    );
    // A route that sets its own Content-Type (a CSV download) must still
    // answer an error as JSON, or Fastify cannot send the envelope.
    void reply
      .status(mapped.status)
      .header('Content-Type', 'application/json; charset=utf-8')
      .send(ErrorResponseFactory.createErrorResponse(mapped));
  }

  private mapError(exception: unknown): MappedError {
    if (exception instanceof AppException) {
      return {
        status: exception.statusCode,
        errorCode: exception.code,
        message: exception.message,
      };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const errorCode =
        HTTP_STATUS_ERROR_CODES[status] ?? ErrorCode.INTERNAL_ERROR;
      return {
        status,
        errorCode,
        message: ERROR_MESSAGES[errorCode],
        errors: readValidationErrors(exception),
      };
    }
    const reason = exception instanceof Error ? exception.stack : undefined;
    this.logger.error('Unhandled error', reason);
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: ErrorCode.INTERNAL_ERROR,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
    };
  }
}
