import { HttpStatus } from '@nestjs/common';

import { UnifiedGetResponse } from '../../domain/interface';

import { createLogId } from './log-id';

export class GetResponseFactory {
  static createGetResponse<T>(input: {
    data: T;
    message: string;
    status?: number;
    logId?: string;
  }): UnifiedGetResponse<T> {
    const { data, message, status = HttpStatus.OK, logId } = input;
    return {
      success: true,
      status,
      logId: createLogId(logId),
      timestamp: new Date().toISOString(),
      message,
      data,
    };
  }
}
