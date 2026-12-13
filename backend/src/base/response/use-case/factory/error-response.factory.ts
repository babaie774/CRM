import { UnifiedErrorResponse } from '../../domain/interface';

import { createLogId } from './log-id';

export class ErrorResponseFactory {
  static createErrorResponse(input: {
    status: number;
    errorCode: string;
    message: string;
    errors?: string[];
    logId?: string;
  }): UnifiedErrorResponse {
    const { status, errorCode, message, errors, logId } = input;
    return {
      success: false,
      status,
      logId: createLogId(logId),
      timestamp: new Date().toISOString(),
      message,
      errorCode,
      ...(errors?.length ? { errors } : {}),
    };
  }
}
