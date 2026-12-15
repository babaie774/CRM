import { RoleType } from '@modules/base/auth/domain/enum';
import { todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  GROWTH_PAGE_LIMIT,
  MAX_PERCENT,
  SALES_GROWTH_MESSAGES,
} from '../../domain/constant';
import { DiscountCode, SalesGrowthSettings } from '../../domain/entity';
import { DiscountKind, DiscountStatus } from '../../domain/enum';
import {
  DISCOUNT_CODE_REPOSITORY_TOKEN,
  DiscountCodeRepositoryPort,
  SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN,
  SalesGrowthSettingsRepositoryPort,
} from '../../domain/interface';
import { discountFor } from '../../domain/util';
import {
  CheckDiscountRequestDto,
  CreateDiscountCodeRequestDto,
  DiscountCheckResponseDto,
  DiscountCodeResponseDto,
  DiscountListQueryRequestDto,
  RedeemDiscountRequestDto,
} from '../dto';

/** Discount codes with dates, quota and allowed customers (25.09, 10.06). */
@Injectable()
export class DiscountCodeService {
  constructor(
    @Inject(DISCOUNT_CODE_REPOSITORY_TOKEN)
    private readonly codes: DiscountCodeRepositoryPort,
    @Inject(SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: SalesGrowthSettingsRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly context: RequestContextService
  ) {}

  async list(
    query: DiscountListQueryRequestDto
  ): Promise<Page<DiscountCodeResponseDto>> {
    const rows = await this.codes.findPage(
      { status: query.status },
      { page: query.page, limit: Math.min(query.limit, GROWTH_PAGE_LIMIT) }
    );
    const names = await this.users.findNames(
      rows.items.map(row => row.createdByUserId)
    );
    return {
      ...rows,
      items: rows.items.map(row =>
        DiscountCodeResponseDto.fromEntity(
          row,
          names.get(row.createdByUserId) ?? null
        )
      ),
    };
  }

  /** An agent's code above the approval limit waits for a manager (10.06). */
  async create(
    input: CreateDiscountCodeRequestDto
  ): Promise<DiscountCodeResponseDto> {
    if (input.kind === DiscountKind.PERCENT && input.value > MAX_PERCENT) {
      throw AppException.badRequest(SALES_GROWTH_MESSAGES.CODE_VALUE_INVALID);
    }
    const startsOn = input.startsOn ?? null;
    const endsOn = input.endsOn ?? null;
    if (startsOn && endsOn && endsOn < startsOn) {
      throw AppException.badRequest(SALES_GROWTH_MESSAGES.CODE_DATES_INVALID);
    }
    if (await this.codes.findByCode(input.code)) {
      throw AppException.conflict(SALES_GROWTH_MESSAGES.CODE_TAKEN);
    }
    const contactIds = Array.from(new Set(input.contactIds ?? []));
    const known = await this.contacts.findNames(contactIds);
    if (known.size !== contactIds.length) {
      throw AppException.notFound(SALES_GROWTH_MESSAGES.CONTACT_NOT_FOUND);
    }
    const actor = this.context.getActor();
    const isPendingApproval =
      actor.role === RoleType.AGENT &&
      isAboveLimit(input.kind, input.value, await this.settings.find());
    const row = await this.codes.create({
      code: input.code,
      name: input.name.trim(),
      kind: input.kind,
      value: input.value,
      startsOn,
      endsOn,
      maxUses: input.maxUses ?? null,
      minAmount: input.minAmount ?? null,
      contactIds,
      status: isPendingApproval
        ? DiscountStatus.PENDING
        : DiscountStatus.ACTIVE,
      createdByUserId: actor.userId,
    });
    return this.toResponse(row);
  }

  async decide(
    id: string,
    isApproved: boolean
  ): Promise<DiscountCodeResponseDto> {
    const row = await this.getById(id);
    if (row.status !== DiscountStatus.PENDING) {
      throw AppException.badRequest(SALES_GROWTH_MESSAGES.CODE_NOT_PENDING);
    }
    row.status = isApproved ? DiscountStatus.ACTIVE : DiscountStatus.REJECTED;
    row.decidedByUserId = this.context.getUserId();
    return this.toResponse(await this.codes.save(row));
  }

  async archive(id: string): Promise<DiscountCodeResponseDto> {
    const row = await this.getById(id);
    row.status = DiscountStatus.ARCHIVED;
    return this.toResponse(await this.codes.save(row));
  }

  async check(
    input: CheckDiscountRequestDto
  ): Promise<DiscountCheckResponseDto> {
    const row = await this.codes.findByCode(input.code);
    if (!row) throw AppException.notFound(SALES_GROWTH_MESSAGES.CODE_NOT_FOUND);
    assertUsable(row, input);
    const discount = discountFor(row.kind, row.value, input.amount);
    return {
      codeId: row.id,
      code: row.code,
      discount,
      payable: input.amount - discount,
    };
  }

  async redeem(
    input: RedeemDiscountRequestDto
  ): Promise<DiscountCheckResponseDto> {
    const result = await this.check(input);
    if (!(await this.codes.takeUse(result.codeId))) {
      throw AppException.badRequest(SALES_GROWTH_MESSAGES.CODE_USED_UP);
    }
    await this.codes.addRedemption({
      codeId: result.codeId,
      contactId: input.contactId,
      invoiceId: input.invoiceId ?? null,
      amount: input.amount,
      discount: result.discount,
      redeemedByUserId: this.context.getUserId(),
    });
    return result;
  }

  private async getById(id: string): Promise<DiscountCode> {
    const row = await this.codes.findById(id);
    if (!row) throw AppException.notFound(SALES_GROWTH_MESSAGES.CODE_NOT_FOUND);
    return row;
  }

  private async toResponse(
    row: DiscountCode
  ): Promise<DiscountCodeResponseDto> {
    const names = await this.users.findNames([row.createdByUserId]);
    return DiscountCodeResponseDto.fromEntity(
      row,
      names.get(row.createdByUserId) ?? null
    );
  }
}

const isAboveLimit = (
  kind: DiscountKind,
  value: number,
  settings: SalesGrowthSettings | null
): boolean => {
  const limit =
    kind === DiscountKind.PERCENT
      ? settings?.approvalPercent
      : settings?.approvalAmount;
  return limit !== null && limit !== undefined && value > limit;
};

/** Every reason a code may not be used now, in the order a customer cares. */
const assertUsable = (
  row: DiscountCode,
  input: CheckDiscountRequestDto
): void => {
  const today = todayDateOnly();
  const problems: [boolean, string][] = [
    [
      row.status !== DiscountStatus.ACTIVE,
      SALES_GROWTH_MESSAGES.CODE_NOT_ACTIVE,
    ],
    [
      !!row.startsOn && today < row.startsOn,
      SALES_GROWTH_MESSAGES.CODE_NOT_STARTED,
    ],
    [!!row.endsOn && today > row.endsOn, SALES_GROWTH_MESSAGES.CODE_EXPIRED],
    [
      row.maxUses !== null && row.usedCount >= row.maxUses,
      SALES_GROWTH_MESSAGES.CODE_USED_UP,
    ],
    [
      row.contactIds.length > 0 && !row.contactIds.includes(input.contactId),
      SALES_GROWTH_MESSAGES.CODE_NOT_ALLOWED,
    ],
    [
      row.minAmount !== null && input.amount < row.minAmount,
      SALES_GROWTH_MESSAGES.CODE_MIN_AMOUNT,
    ],
  ];
  const problem = problems.find(([isFailing]) => isFailing);
  if (problem) throw AppException.badRequest(problem[1]);
};
