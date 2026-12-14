import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { DealStatus } from '@modules/deal/domain/enum';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  GROWTH_PAGE_LIMIT,
  SALES_GROWTH_MESSAGES,
} from '../../domain/constant';
import { CommissionEntry } from '../../domain/entity';
import { CommissionRole, CommissionStatus } from '../../domain/enum';
import {
  COMMISSION_REPOSITORY_TOKEN,
  CommissionRepositoryPort,
  GROWTH_QUERY_REPOSITORY_TOKEN,
  GrowthQueryRepositoryPort,
  SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN,
  SalesGrowthSettingsRepositoryPort,
} from '../../domain/interface';
import { shareOf } from '../../domain/util';
import {
  AddCommissionRequestDto,
  CommissionListQueryRequestDto,
  CommissionResponseDto,
} from '../dto';

/** Allowed moves: pending to approved or cancelled, approved to paid or cancelled. */
const NEXT_STATUSES: Record<CommissionStatus, CommissionStatus[]> = {
  [CommissionStatus.PENDING]: [
    CommissionStatus.APPROVED,
    CommissionStatus.CANCELLED,
  ],
  [CommissionStatus.APPROVED]: [
    CommissionStatus.PAID,
    CommissionStatus.CANCELLED,
  ],
  [CommissionStatus.PAID]: [],
  [CommissionStatus.CANCELLED]: [],
};

/** Shares of won deals for the owner, helping experts and referrers (25.06). */
@Injectable()
export class CommissionService {
  constructor(
    @Inject(COMMISSION_REPOSITORY_TOKEN)
    private readonly commissions: CommissionRepositoryPort,
    @Inject(SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: SalesGrowthSettingsRepositoryPort,
    @Inject(GROWTH_QUERY_REPOSITORY_TOKEN)
    private readonly queries: GrowthQueryRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  /** Agents only ever see their own lines. */
  async list(
    query: CommissionListQueryRequestDto
  ): Promise<Page<CommissionResponseDto>> {
    const actor = this.context.getActor();
    const userId = actor.role === RoleType.AGENT ? actor.userId : query.userId;
    const rows = await this.commissions.findPage(
      { status: query.status, userId },
      { page: query.page, limit: Math.min(query.limit, GROWTH_PAGE_LIMIT) }
    );
    const names = await this.users.findNames(
      rows.items.flatMap(row => (row.userId ? [row.userId] : []))
    );
    return {
      ...rows,
      items: rows.items.map(row =>
        CommissionResponseDto.fromEntity(
          row,
          row.userId ? (names.get(row.userId) ?? null) : null
        )
      ),
    };
  }

  async add(input: AddCommissionRequestDto): Promise<CommissionResponseDto> {
    const { userId, referrerName } = await this.payee(input);
    const deal = await this.queries.findDeal(input.dealId);
    if (!deal)
      throw AppException.notFound(SALES_GROWTH_MESSAGES.DEAL_NOT_FOUND);
    if (deal.status !== DealStatus.WON) {
      throw AppException.badRequest(SALES_GROWTH_MESSAGES.DEAL_NOT_WON);
    }
    const settings = await this.settings.find();
    const percent =
      input.percent ??
      (userId ? settings?.assistPercent : settings?.referrerPercent) ??
      0;
    const row = await this.commissions.create({
      dealId: deal.id,
      dealTitle: deal.title,
      role: input.role,
      userId,
      referrerName,
      percent,
      baseAmount: deal.value,
      amount: shareOf(deal.value, percent),
      status: CommissionStatus.PENDING,
    });
    return this.toResponse(row);
  }

  async setStatus(
    id: string,
    status: CommissionStatus
  ): Promise<CommissionResponseDto> {
    const row = await this.commissions.findById(id);
    if (!row) {
      throw AppException.notFound(SALES_GROWTH_MESSAGES.COMMISSION_NOT_FOUND);
    }
    if (!NEXT_STATUSES[row.status].includes(status)) {
      throw AppException.badRequest(
        SALES_GROWTH_MESSAGES.COMMISSION_STATUS_INVALID
      );
    }
    row.status = status;
    if (status === CommissionStatus.PAID) row.paidAt = new Date();
    return this.toResponse(await this.commissions.save(row));
  }

  /** A deal was won: the owner's share, once, when the settings give one. */
  async onDealWon(dealId: string): Promise<boolean> {
    const settings = await this.settings.find();
    if (!settings?.ownerPercent) return false;
    const deal = await this.queries.findDeal(dealId);
    if (deal?.status !== DealStatus.WON || !deal.value) return false;
    return this.commissions.createOwnerLine({
      dealId: deal.id,
      dealTitle: deal.title,
      role: CommissionRole.OWNER,
      userId: deal.ownerUserId,
      referrerName: null,
      percent: settings.ownerPercent,
      baseAmount: deal.value,
      amount: shareOf(deal.value, settings.ownerPercent),
      status: CommissionStatus.PENDING,
    });
  }

  /** A helping expert needs an active user; a referrer needs a name. */
  private async payee(
    input: AddCommissionRequestDto
  ): Promise<{ userId: string | null; referrerName: string | null }> {
    if (input.role === CommissionRole.ASSIST) {
      if (!input.userId) {
        throw AppException.badRequest(
          SALES_GROWTH_MESSAGES.COMMISSION_TARGET_INVALID
        );
      }
      if (!(await this.users.isActiveMember(input.userId))) {
        throw AppException.badRequest(SALES_GROWTH_MESSAGES.USER_INVALID);
      }
      return { userId: input.userId, referrerName: null };
    }
    const referrerName = input.referrerName?.trim();
    if (!referrerName) {
      throw AppException.badRequest(
        SALES_GROWTH_MESSAGES.COMMISSION_TARGET_INVALID
      );
    }
    return { userId: null, referrerName };
  }

  private async toResponse(
    row: CommissionEntry
  ): Promise<CommissionResponseDto> {
    const names = await this.users.findNames(row.userId ? [row.userId] : []);
    return CommissionResponseDto.fromEntity(
      row,
      row.userId ? (names.get(row.userId) ?? null) : null
    );
  }
}
