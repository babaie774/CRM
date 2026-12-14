import { OrgUnitDirectoryPort } from '@modules/access/use-case/port';
import {
  AccessSection,
  DataScope,
  PackageKey,
  RoleType,
} from '@modules/base/auth/domain/enum';
import { ActorAccess } from '@modules/base/request-context/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { UserDirectoryPort } from '@modules/identity/use-case/port';

import { REPORT_MESSAGES } from '../../domain/constant';
import { ReportRepositoryPort } from '../../domain/interface';
import { CallReportQueryRequestDto, ReportRangeQueryRequestDto } from '../dto';

import { ReportService } from './report.service';

const AGENT_ID = 'agent-1';

function setup(
  role: RoleType,
  packages: PackageKey[] = [PackageKey.CORE],
  access?: ActorAccess
) {
  const reports = {
    salesFigures: jest
      .fn()
      .mockResolvedValueOnce({ invoicedAmount: 150, paidAmount: 0 })
      .mockResolvedValueOnce({ invoicedAmount: 100, paidAmount: 0 }),
    dealFigures: jest.fn().mockResolvedValue({
      dealsOpened: 1,
      dealsWon: 1,
      dealsWonAmount: 1,
    }),
    callTotals: jest.fn().mockResolvedValue({}),
    callsByUser: jest.fn().mockResolvedValue([]),
    callsByOutcome: jest.fn().mockResolvedValue([]),
  };
  const users = { findNames: jest.fn().mockResolvedValue(new Map()) };
  const units = {
    userIdsUnder: jest.fn().mockResolvedValue(['agent-1', 'agent-3']),
  };
  const context = {
    getActor: () => ({ userId: AGENT_ID, role, packages, access }),
  };
  const service = new ReportService(
    reports as unknown as ReportRepositoryPort,
    users as unknown as UserDirectoryPort,
    units as unknown as OrgUnitDirectoryPort,
    context as unknown as RequestContextService
  );
  return { service, reports };
}

const range = (from: string, to: string) =>
  Object.assign(new ReportRangeQueryRequestDto(), { from, to });

describe('ReportService', () => {
  it('compares a figure with the period before', async () => {
    const t = setup(RoleType.OWNER);
    const report = await t.service.sales(range('2026-12-01', '2026-12-10'));
    expect(report).toMatchObject({
      days: 10,
      invoicedAmount: { current: 150, previous: 100, changePercent: 50 },
      dealsWon: null,
    });
    expect(t.reports.dealFigures).not.toHaveBeenCalled();
  });

  it('adds deal figures only with the marketing package', async () => {
    const t = setup(RoleType.OWNER, [PackageKey.CORE, PackageKey.MARKETING]);
    const report = await t.service.sales(range('2026-12-01', '2026-12-10'));
    expect(report.dealsWon).toMatchObject({ current: 1 });
  });

  it('refuses a reversed range', async () => {
    const t = setup(RoleType.OWNER);
    await expect(
      t.service.sales(range('2026-12-10', '2026-12-01'))
    ).rejects.toMatchObject({ message: REPORT_MESSAGES.RANGE_INVALID });
  });

  it('shows an agent only their own calls, whatever they ask for', async () => {
    const t = setup(RoleType.AGENT);
    await t.service.calls(
      Object.assign(new CallReportQueryRequestDto(), {
        from: '2026-12-01',
        to: '2026-12-10',
        ownerUserId: 'agent-2',
      })
    );
    expect(t.reports.callsByUser).toHaveBeenCalledWith(expect.anything(), {
      ownerUserId: AGENT_ID,
      owners: null,
    });
  });

  it('counts only the users of the chosen branch', async () => {
    const t = setup(RoleType.OWNER);
    await t.service.sales(
      Object.assign(range('2026-12-01', '2026-12-10'), { unitId: 'unit-1' })
    );
    expect(t.reports.salesFigures).toHaveBeenCalledWith(expect.anything(), [
      'agent-1',
      'agent-3',
    ]);
  });

  it('keeps a branch-scoped role inside its own branch', async () => {
    const t = setup(RoleType.MANAGER, [PackageKey.CORE], {
      roleId: 'role-1',
      sections: {
        [AccessSection.REPORTS]: { actions: [], scope: DataScope.BRANCH },
      },
      hiddenFields: {},
      teamUserIds: [AGENT_ID],
      branchUserIds: [AGENT_ID, 'agent-2'],
    });
    await t.service.sales(
      Object.assign(range('2026-12-01', '2026-12-10'), { unitId: 'unit-1' })
    );
    expect(t.reports.salesFigures).toHaveBeenCalledWith(expect.anything(), [
      AGENT_ID,
    ]);
  });
});
