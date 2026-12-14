import { randomBytes } from 'node:crypto';

import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  CAMPAIGN_LOOKUP_PORT,
  CampaignLookupPort,
} from '@modules/campaign/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  LEAD_FORM_DEFAULT_SOURCE,
  LEAD_FORM_MAX_COUNT,
  LEAD_FORM_MESSAGES,
  LEAD_FORM_STATS_WINDOW_MS,
  LEAD_FORM_TOKEN_BYTES,
} from '../../domain/constant';
import { LeadForm } from '../../domain/entity';
import {
  LEAD_FORM_REPOSITORY_TOKEN,
  LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN,
  LeadFormRepositoryPort,
  LeadFormSubmissionRepositoryPort,
} from '../../domain/interface';
import { LeadFormResponseDto, SaveLeadFormRequestDto } from '../dto';

const newToken = (): string =>
  randomBytes(LEAD_FORM_TOKEN_BYTES).toString('base64url');

/** Staff side of web forms: create, edit, rotate the link (02.03, 02.08). */
@Injectable()
export class LeadFormService {
  constructor(
    @Inject(LEAD_FORM_REPOSITORY_TOKEN)
    private readonly forms: LeadFormRepositoryPort,
    @Inject(LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN)
    private readonly submissions: LeadFormSubmissionRepositoryPort,
    @Inject(CAMPAIGN_LOOKUP_PORT) private readonly campaigns: CampaignLookupPort
  ) {}

  async findAll(): Promise<LeadFormResponseDto[]> {
    const forms = await this.forms.findAll();
    const since = new Date(Date.now() - LEAD_FORM_STATS_WINDOW_MS);
    const stats = await this.submissions.statsSince(
      forms.map(form => form.id),
      since
    );
    const byId = new Map(stats.map(row => [row.formId, row]));
    return forms.map(form =>
      LeadFormResponseDto.fromForm(form, byId.get(form.id))
    );
  }

  async create(input: SaveLeadFormRequestDto): Promise<LeadFormResponseDto> {
    if ((await this.forms.count()) >= LEAD_FORM_MAX_COUNT) {
      throw AppException.badRequest(LEAD_FORM_MESSAGES.TOO_MANY);
    }
    const form = await this.forms.create({
      ...(await this.toValues(input)),
      token: newToken(),
      isActive: input.isActive ?? true,
    });
    return LeadFormResponseDto.fromForm(form);
  }

  async update(
    id: string,
    input: SaveLeadFormRequestDto
  ): Promise<LeadFormResponseDto> {
    const form = await this.getById(id);
    Object.assign(form, await this.toValues(input));
    if (input.isActive !== undefined) form.isActive = input.isActive;
    return LeadFormResponseDto.fromForm(await this.forms.save(form));
  }

  /** The old link stops working at once. */
  async rotateToken(id: string): Promise<LeadFormResponseDto> {
    const form = await this.getById(id);
    form.token = newToken();
    return LeadFormResponseDto.fromForm(await this.forms.save(form));
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.forms.softDelete(id);
  }

  private async getById(id: string): Promise<LeadForm> {
    const form = await this.forms.findById(id);
    if (!form) throw AppException.notFound(LEAD_FORM_MESSAGES.NOT_FOUND);
    return form;
  }

  private async toValues(
    input: SaveLeadFormRequestDto
  ): Promise<Partial<LeadForm>> {
    const campaignId = input.campaignId ?? null;
    if (campaignId && !(await this.campaigns.exists(campaignId))) {
      throw AppException.badRequest(LEAD_FORM_MESSAGES.CAMPAIGN_NOT_FOUND);
    }
    return {
      name: input.name.trim(),
      title: input.title.trim(),
      description: input.description?.trim() || null,
      fields: { ...input.fields },
      campaignId,
      source: input.source?.trim() || LEAD_FORM_DEFAULT_SOURCE,
      successMessage: input.successMessage?.trim() || null,
    };
  }
}
