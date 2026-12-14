/** The response envelope of every route. `data` is flat (flat-response-shape.mdc). */
export interface UnifiedResponse<T> {
  success: boolean;
  status: number;
  logId: string;
  timestamp: string;
  message: string;
  data?: T;
}

export interface UnifiedGetResponse<T> extends UnifiedResponse<T> {
  success: true;
  data: T;
}

export interface UnifiedErrorResponse extends UnifiedResponse<never> {
  success: false;
  errorCode: string;
  errors?: string[];
}

/** A list: `data` is the array of flat rows, paging fields sit on the envelope. */
export interface UnifiedPaginatedResponse<T> extends UnifiedResponse<T[]> {
  success: true;
  data: T[];
  total: number;
  page: number;
  limit: number;
}
