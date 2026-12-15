import { Inject, Injectable } from '@nestjs/common';

import {
  LEAD_ROUTING_SETTINGS_REPOSITORY_TOKEN,
  LeadRoutingSettingsRepositoryPort,
} from '../../domain/interface';
import {
  RoutingSettingsResponseDto,
  SaveRoutingSettingsRequestDto,
} from '../dto';

/** Reclaim (03.07) and reactivation (04.12) switches of the tenant. */
@Injectable()
export class RoutingSettingsService {
  constructor(
    @Inject(LEAD_ROUTING_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: LeadRoutingSettingsRepositoryPort
  ) {}

  async find(): Promise<RoutingSettingsResponseDto> {
    return RoutingSettingsResponseDto.fromEntity(await this.settings.find());
  }

  async save(
    input: SaveRoutingSettingsRequestDto
  ): Promise<RoutingSettingsResponseDto> {
    const saved = await this.settings.upsert({
      reclaimAfterHours: input.reclaimAfterHours ?? null,
      reactivateAfterDays: input.reactivateAfterDays ?? null,
    });
    return RoutingSettingsResponseDto.fromEntity(saved);
  }
}
