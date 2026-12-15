import { randomUUID } from 'node:crypto';

import { Inject, Injectable } from '@nestjs/common';

import { EDUCATION_DEFAULT_CHECKLIST } from '../../domain/constant';
import { EducationSettings } from '../../domain/entity';
import {
  EDUCATION_SETTINGS_REPOSITORY_TOKEN,
  EducationSettingsRepositoryPort,
} from '../../domain/interface';
import {
  EducationSettingsResponseDto,
  SaveEducationSettingsRequestDto,
} from '../dto';

@Injectable()
export class EducationSettingsService {
  constructor(
    @Inject(EDUCATION_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: EducationSettingsRepositoryPort
  ) {}

  /** The tenant's settings, made with defaults on first use. */
  async load(): Promise<EducationSettings> {
    return (
      (await this.settings.find()) ??
      this.settings.upsert({ checklistItems: [...EDUCATION_DEFAULT_CHECKLIST] })
    );
  }

  async get(): Promise<EducationSettingsResponseDto> {
    return EducationSettingsResponseDto.fromEntity(await this.load());
  }

  async save(
    body: SaveEducationSettingsRequestDto
  ): Promise<EducationSettingsResponseDto> {
    const row = await this.settings.upsert({
      missingReportDays: body.missingReportDays,
      isPlanReviewRequired: body.isPlanReviewRequired,
      checklistItems: body.checklistItems.map(item => item.trim()),
      intakeTemplates: { ...body.intakeTemplates },
      planTemplates: body.planTemplates.map(template => ({
        id: template.id ?? randomUUID(),
        name: template.name.trim(),
        items: template.items.map(item => ({ ...item })),
      })),
    });
    return EducationSettingsResponseDto.fromEntity(row);
  }
}
