import { isPublicHttpsUrl } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  FINANCE_MESSAGES,
  TAX_MEMORY_ID_LENGTH,
  TAX_SERVICE_ID_LENGTH,
} from '../../domain/constant';
import { FinanceSettings } from '../../domain/entity';
import {
  FINANCE_SETTINGS_REPOSITORY_TOKEN,
  FinanceSettingsRepositoryPort,
} from '../../domain/interface';
import {
  FinanceSettingsResponseDto,
  SaveFinanceSettingsRequestDto,
  toSettingsResponse,
} from '../dto';

const MEMORY_ID_PATTERN = new RegExp(`^[A-Za-z0-9]{${TAX_MEMORY_ID_LENGTH}}$`);
const SERVICE_ID_PATTERN = new RegExp(`^\\d{${TAX_SERVICE_ID_LENGTH}}$`);

type TextKey = Exclude<
  keyof SaveFinanceSettingsRequestDto,
  'isTaxEnabled' | 'taxBridgeToken'
>;

const TEXT_KEYS: TextKey[] = [
  'legalName',
  'economicCode',
  'nationalId',
  'registrationNo',
  'postalCode',
  'phone',
  'address',
  'invoiceFooter',
  'merchantId',
  'taxMemoryId',
  'taxServiceId',
  'taxBridgeUrl',
];

/** Seller details, online payment and the tax system link (18.15, 18.16, 18.18). */
@Injectable()
export class FinanceSettingsService {
  constructor(
    @Inject(FINANCE_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: FinanceSettingsRepositoryPort
  ) {}

  async get(): Promise<FinanceSettingsResponseDto> {
    const [row, endpoint] = await Promise.all([
      this.settings.find(),
      this.settings.findTaxEndpoint(),
    ]);
    return toSettingsResponse(row, Boolean(endpoint?.token));
  }

  find(): Promise<FinanceSettings | null> {
    return this.settings.find();
  }

  async save(
    input: SaveFinanceSettingsRequestDto
  ): Promise<FinanceSettingsResponseDto> {
    const values: Partial<FinanceSettings> = {};
    for (const key of TEXT_KEYS) {
      if (input[key] !== undefined) values[key] = input[key].trim() || null;
    }
    if (input.isTaxEnabled !== undefined) {
      values.isTaxEnabled = input.isTaxEnabled;
    }
    if (input.taxBridgeToken !== undefined) {
      values.taxBridgeToken = input.taxBridgeToken.trim() || null;
    }
    this.check(values);
    if (values.taxMemoryId)
      values.taxMemoryId = values.taxMemoryId.toUpperCase();
    await this.settings.save(values);
    return this.get();
  }

  private check(values: Partial<FinanceSettings>): void {
    if (values.taxMemoryId && !MEMORY_ID_PATTERN.test(values.taxMemoryId)) {
      throw AppException.badRequest(FINANCE_MESSAGES.MEMORY_ID_INVALID);
    }
    if (values.taxServiceId && !SERVICE_ID_PATTERN.test(values.taxServiceId)) {
      throw AppException.badRequest(FINANCE_MESSAGES.SERVICE_ID_INVALID);
    }
    if (values.taxBridgeUrl && !isPublicHttpsUrl(values.taxBridgeUrl)) {
      throw AppException.badRequest(FINANCE_MESSAGES.URL_NOT_ALLOWED);
    }
  }
}
