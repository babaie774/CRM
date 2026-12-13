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
