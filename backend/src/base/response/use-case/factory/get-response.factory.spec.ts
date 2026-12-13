import { ErrorResponseFactory } from './error-response.factory';
import { GetResponseFactory } from './get-response.factory';

describe('GetResponseFactory', () => {
  it('wraps flat data in the success envelope', () => {
    const response = GetResponseFactory.createGetResponse({
      data: { status: 'up' },
      message: 'done',
    });

    expect(response).toMatchObject({
      success: true,
      status: 200,
      message: 'done',
      data: { status: 'up' },
    });
    expect(response.logId).toEqual(expect.any(String));
    expect(Date.parse(response.timestamp)).not.toBeNaN();
  });

  it('keeps a given log id', () => {
    const response = GetResponseFactory.createGetResponse({
      data: {},
      message: 'done',
      logId: 'log-1',
    });

    expect(response.logId).toBe('log-1');
  });
});

describe('ErrorResponseFactory', () => {
  it('leaves out an empty error list', () => {
    const response = ErrorResponseFactory.createErrorResponse({
      status: 404,
      errorCode: 'NOT_FOUND',
      message: 'missing',
      errors: [],
    });

    expect(response).toMatchObject({
      success: false,
      status: 404,
      errorCode: 'NOT_FOUND',
    });
    expect(response).not.toHaveProperty('errors');
  });
});
