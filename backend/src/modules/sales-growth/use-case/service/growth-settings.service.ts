import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { SALES_GROWTH_MESSAGES } from '../../domain/constant';
import {
  SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN,
  SalesGrowthSettingsRepositoryPort,
} from '../../domain/interface';
import { areTiersValid } from '../../domain/util';
import {
  GrowthSettingsResponseDto,
  SaveGrowthSettingsRequestDto,
} from '../dto';

/** Discount approval limit, commission shares and loyalty rules of the tenant. */
@Injectable()
export class GrowthSettingsService {
  constructor(
    @Inject(SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: SalesGrowthSettingsRepositoryPort
  ) {}

  async get(): Promise<GrowthSettingsResponseDto> {
    return GrowthSettingsResponseDto.fromEntity(await this.settings.find());
  }

  async save(
    input: SaveGrowthSettingsRequestDto
  ): Promise<GrowthSettingsResponseDto> {
    const tiers = input.loyaltyTiers.map(tier => ({
      name: tier.name.trim(),
      minPoints: tier.minPoints,
    }));
    if (!areTiersValid(tiers)) {
      throw AppException.badRequest(SALES_GROWTH_MESSAGES.TIERS_INVALID);
    }
    const row = await this.settings.upsert({
      approvalPercent: input.approvalPercent ?? null,
      approvalAmount: input.approvalAmount ?? null,
      ownerPercent: input.ownerPercent,
      assistPercent: input.assistPercent,
      referrerPercent: input.referrerPercent,
      rialsPerPoint: input.rialsPerPoint ?? null,
      loyaltyTiers: tiers,
    });
    return GrowthSettingsResponseDto.fromEntity(row);
  }
}
