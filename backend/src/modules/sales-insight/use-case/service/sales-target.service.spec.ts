import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { UserDirectoryPort } from '@modules/identity/use-case/port';

import { SALES_INSIGHT_MESSAGES, TARGET_MAX_ROWS } from '../../domain/constant';
import { SalesTarget } from '../../domain/entity';
import {
  SalesInsightRepositoryPort,
  SalesTargetRepositoryPort,
} from '../../domain/interface';
import { SaveSalesTargetRequestDto } from '../dto';

import { SalesTargetService } from './sales-target.service';

const GOAL = 10;

function setup() {
  const targets = {
    count: jest.fn().mockResolvedValue(0),
    create: jest.fn(async (row: Partial<SalesTarget>) =>
      Object.assign(new SalesTarget(), { id: 'target-1', ...row })
    ),
    findById: jest.fn().mockResolvedValue(null),
    softDelete: jest.fn(),
  };
  const insights = {
    targetActuals: jest
      .fn()
      .mockResolvedValue({ wonAmount: 0, wonDeals: 0, convertedLeads: 0 }),
  };
  const users = {
    isActiveMember: jest.fn().mockResolvedValue(true),
    findNames: jest.fn().mockResolvedValue(new Map()),
  };
  const service = new SalesTargetService(
    targets as unknown as SalesTargetRepositoryPort,
    insights as unknown as SalesInsightRepositoryPort,
    users as unknown as UserDirectoryPort
  );
  return { service, targets, users };
}

const input = (values: Partial<SaveSalesTargetRequestDto> = {}) =>
  Object.assign(new SaveSalesTargetRequestDto(), {
    startsOn: '2026-12-01',
    endsOn: '2026-12-31',
    wonDeals: GOAL,
    ...values,
  });

const rejectsWith = (message: string) =>
  expect.objectContaining({
    statusCode: AppException.badRequest().statusCode,
    message,
  });

describe('SalesTargetService', () => {
  it('saves a team goal for a valid period', async () => {
    const t = setup();
    await t.service.create(input());
    expect(t.targets.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: null, wonDeals: GOAL, wonAmount: null })
    );
  });

  it('refuses an empty goal, a bad period or an outside user', async () => {
    const t = setup();
    await expect(
      t.service.create(input({ wonDeals: undefined }))
    ).rejects.toEqual(rejectsWith(SALES_INSIGHT_MESSAGES.TARGET_EMPTY));
    await expect(
      t.service.create(input({ startsOn: '2026-12-31', endsOn: '2026-12-01' }))
    ).rejects.toEqual(rejectsWith(SALES_INSIGHT_MESSAGES.TARGET_RANGE_INVALID));
    await expect(
      t.service.create(input({ startsOn: '2026-01-01', endsOn: '2027-06-01' }))
    ).rejects.toEqual(rejectsWith(SALES_INSIGHT_MESSAGES.TARGET_RANGE_INVALID));
    t.users.isActiveMember.mockResolvedValue(false);
    await expect(
      t.service.create(input({ userId: 'stranger' }))
    ).rejects.toEqual(rejectsWith(SALES_INSIGHT_MESSAGES.TARGET_USER_INVALID));
    expect(t.targets.create).not.toHaveBeenCalled();
  });

  it('stops at the row limit', async () => {
    const t = setup();
    t.targets.count.mockResolvedValue(TARGET_MAX_ROWS);
    await expect(t.service.create(input())).rejects.toEqual(
      rejectsWith(SALES_INSIGHT_MESSAGES.TOO_MANY_TARGETS)
    );
  });

  it('returns 404 for a target the repository cannot see', async () => {
    const t = setup();
    await expect(t.service.remove('x')).rejects.toMatchObject({
      statusCode: AppException.notFound().statusCode,
    });
  });
});
