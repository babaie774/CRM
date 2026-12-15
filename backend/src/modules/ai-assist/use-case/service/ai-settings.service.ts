import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { AI_MESSAGES as M } from '../../domain/constant';
import { AiSettings } from '../../domain/entity';
import {
  AI_SETTINGS_REPOSITORY_TOKEN,
  AiEndpoint,
  AiSettingsRepositoryPort,
  QualityCriterion,
} from '../../domain/interface';
import { AiSettingsResponseDto, SaveAiSettingsRequestDto } from '../dto';

const clean = (value: string | null | undefined): string | null =>
  value?.trim() || null;

const toResponse = (row: AiSettings | null): AiSettingsResponseDto => ({
  isEnabled: row?.isEnabled ?? false,
  baseUrl: row?.baseUrl ?? null,
  hasApiKey: Boolean(row?.apiKey),
  chatModel: row?.chatModel ?? null,
  transcribeModel: row?.transcribeModel ?? null,
  qualityCriteria: row?.qualityCriteria ?? [],
});

@Injectable()
export class AiSettingsService {
  constructor(
    @Inject(AI_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: AiSettingsRepositoryPort
  ) {}

  async get(): Promise<AiSettingsResponseDto> {
    return toResponse(await this.settings.findWithKey());
  }

  async save(body: SaveAiSettingsRequestDto): Promise<AiSettingsResponseDto> {
    const row =
      (await this.settings.findWithKey()) ??
      (await this.settings.create({ qualityCriteria: [] }));
    row.isEnabled = body.isEnabled;
    row.baseUrl = clean(body.baseUrl);
    row.chatModel = clean(body.chatModel);
    row.transcribeModel = clean(body.transcribeModel);
    if (body.apiKey !== undefined) row.apiKey = clean(body.apiKey);
    row.qualityCriteria = body.qualityCriteria.map(item => ({
      key: item.key,
      label: item.label.trim(),
      weight: item.weight,
    }));
    return toResponse(await this.settings.save(row));
  }

  async chatEndpoint(): Promise<AiEndpoint> {
    const row = await this.ready();
    if (!row.chatModel) throw AppException.badRequest(M.DISABLED);
    return this.endpoint(row, row.chatModel);
  }

  async transcribeEndpoint(): Promise<AiEndpoint> {
    const row = await this.ready();
    if (!row.transcribeModel) {
      throw AppException.badRequest(M.NO_TRANSCRIBE_MODEL);
    }
    return this.endpoint(row, row.transcribeModel);
  }

  async criteria(): Promise<QualityCriterion[]> {
    const row = await this.settings.find();
    if (!row?.qualityCriteria.length) {
      throw AppException.badRequest(M.NO_CRITERIA);
    }
    return row.qualityCriteria;
  }

  private async ready(): Promise<AiSettings> {
    const row = await this.settings.findWithKey();
    if (!row?.isEnabled || !row.baseUrl) {
      throw AppException.badRequest(M.DISABLED);
    }
    return row;
  }

  private endpoint(row: AiSettings, model: string): AiEndpoint {
    return { baseUrl: row.baseUrl ?? '', apiKey: row.apiKey, model };
  }
}
