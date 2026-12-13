export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errorCode: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
