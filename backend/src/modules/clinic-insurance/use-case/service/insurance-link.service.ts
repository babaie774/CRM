import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  CLINIC_INSURANCE_MESSAGES as M,
  INSURANCE_ERROR_MAX_LENGTH,
} from '../../domain/constant';
import { InsuranceLink } from '../../domain/entity';
import { InsuranceLinkMode } from '../../domain/enum';
import {
  CLINIC_INSURANCE_STORE_PORT,
  ClinicInsuranceStorePort,
  INSURANCE_LINK_REPOSITORY_TOKEN,
  InsuranceEndpoint,
  InsuranceLinkRepositoryPort,
} from '../../domain/interface';
import { InsuranceLinkResponseDto, SaveInsuranceLinkRequestDto } from '../dto';

/** How the clinic reaches the insurers: by hand or through a bridge (28.14). */
@Injectable()
export class InsuranceLinkService {
  constructor(
    @Inject(CLINIC_INSURANCE_STORE_PORT)
    private readonly store: ClinicInsuranceStorePort,
    @Inject(INSURANCE_LINK_REPOSITORY_TOKEN)
    private readonly links: InsuranceLinkRepositoryPort
  ) {}

  async get(): Promise<InsuranceLinkResponseDto> {
    const link = await this.find();
    const token = link ? await this.links.findToken(link.id) : null;
    return InsuranceLinkResponseDto.fromEntity(link, Boolean(token));
  }

  async save(
    input: SaveInsuranceLinkRequestDto
  ): Promise<InsuranceLinkResponseDto> {
    const baseUrl = input.baseUrl?.trim() || null;
    if (input.mode === InsuranceLinkMode.HTTP_JSON && !baseUrl) {
      throw AppException.badRequest(M.URL_REQUIRED);
    }
    const values = {
      mode: input.mode,
      baseUrl,
      centerCode: input.centerCode?.trim() || null,
      lastError: null,
    };
    const current = await this.find();
    const table = this.store.of(InsuranceLink);
    const link = current
      ? await table.save(Object.assign(current, values))
      : await table.create(values);
    if (input.apiToken !== undefined) {
      await this.links.saveToken(link.id, input.apiToken.trim() || null);
    }
    return this.get();
  }

  /** The bridge to call, or null when the clinic works by hand. */
  async endpoint(): Promise<InsuranceEndpoint | null> {
    const link = await this.find();
    if (link?.mode !== InsuranceLinkMode.HTTP_JSON || !link.baseUrl) {
      return null;
    }
    return {
      baseUrl: link.baseUrl,
      apiToken: await this.links.findToken(link.id),
      centerCode: link.centerCode,
    };
  }

  /** Keeps the last bridge error on the settings page; null clears it. */
  async noteError(error: string | null): Promise<void> {
    const link = await this.find();
    if (!link || link.lastError === error) return;
    link.lastError = error?.slice(0, INSURANCE_ERROR_MAX_LENGTH) ?? null;
    await this.store.of(InsuranceLink).save(link);
  }

  private find(): Promise<InsuranceLink | null> {
    return this.store.of(InsuranceLink).findOne({});
  }
}
