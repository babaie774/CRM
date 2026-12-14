import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { ArgumentsHost, Logger, NotFoundException } from '@nestjs/common';

import { AppExceptionFilter } from './app-exception.filter';

const createHost = (headers: Record<string, string> = {}) => {
  const reply = { status: jest.fn(), header: jest.fn(), send: jest.fn() };
  reply.status.mockReturnValue(reply);
  reply.header.mockReturnValue(reply);
  reply.send.mockReturnValue(Promise.resolve());
  const host = {
    switchToHttp: () => ({
      getResponse: () => reply,
      getRequest: () => ({ headers }),
    }),
  } as unknown as ArgumentsHost;
  return { host, reply };
};

describe('AppExceptionFilter', () => {
  const filter = new AppExceptionFilter();

  beforeAll(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  it('keeps the code, status and message of an AppException', () => {
    const { host, reply } = createHost();

    filter.catch(AppException.notFound('not here'), host);

    expect(reply.status).toHaveBeenCalledWith(404);
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        errorCode: 'NOT_FOUND',
        message: 'not here',
      })
    );
  });

  it('maps a Nest HTTP exception to its error code', () => {
    const { host, reply } = createHost();

    filter.catch(new NotFoundException(), host);

    expect(reply.status).toHaveBeenCalledWith(404);
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ errorCode: 'NOT_FOUND' })
    );
  });

  it('hides the details of an unknown error', () => {
    const { host, reply } = createHost();

    filter.catch(new Error('database password is wrong'), host);

    expect(reply.status).toHaveBeenCalledWith(500);
    const body = reply.send.mock.calls[0][0] as { message: string };
    expect(body.message).not.toContain('password');
  });

  it('answers in English when the panel asks for it', () => {
    const { host, reply } = createHost({ 'x-crm-locale': 'en' });

    filter.catch(new NotFoundException(), host);

    const body = reply.send.mock.calls[0][0] as { message: string };
    expect(body.message).toBe('Nothing was found');
  });
});
