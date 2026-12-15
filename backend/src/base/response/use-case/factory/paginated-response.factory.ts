import { HttpStatus } from '@nestjs/common';

import { UnifiedPaginatedResponse } from '../../domain/interface';

import { createLogId } from './log-id';

export class PaginatedResponseFactory {
  static createPaginatedResponse<T>(input: {
    data: T[];
    total: number;
    page: number;
    limit: number;
    message: string;
  }): UnifiedPaginatedResponse<T> {
    return {
      success: true,
      status: HttpStatus.OK,
      logId: createLogId(),
      timestamp: new Date().toISOString(),
      message: input.message,
      data: input.data,
      total: input.total,
      page: input.page,
      limit: input.limit,
    };
  }
}
