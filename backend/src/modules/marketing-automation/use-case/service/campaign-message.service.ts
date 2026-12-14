import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  MARKETING_AUTOMATION_MESSAGES,
  MESSAGE_PAGE_LIMIT,
  MESSAGE_RESULT_DAYS,
} from '../../domain/constant';
import { CampaignMessage } from '../../domain/entity';
import { CampaignMessageStatus, MessageVariant } from '../../domain/enum';
import {
  CAMPAIGN_MESSAGE_REPOSITORY_TOKEN,
  CampaignMessageRepositoryPort,
  MARKETING_QUERY_REPOSITORY_TOKEN,
  MarketingQueryRepositoryPort,
  MessageStats,
} from '../../domain/interface';
import { CampaignMessageResponseDto, ScheduleMessageRequestDto } from '../dto';

import { SegmentService } from './segment.service';

const NO_STATS = { recipients: 0, sent: 0, replied: 0, converted: 0 };

/** Campaign SMS to a smart group at a set time (08.06, 08.08), with A/B (08.10). */
@Injectable()
export class CampaignMessageService {
  constructor(
    @Inject(CAMPAIGN_MESSAGE_REPOSITORY_TOKEN)
    private readonly messages: CampaignMessageRepositoryPort,
    @Inject(MARKETING_QUERY_REPOSITORY_TOKEN)
    private readonly queries: MarketingQueryRepositoryPort,
    private readonly segments: SegmentService,
    private readonly context: RequestContextService
  ) {}

  async list(page: number): Promise<Page<CampaignMessageResponseDto>> {
    const rows = await this.messages.findPage({
      page,
      limit: MESSAGE_PAGE_LIMIT,
    });
    const stats = await this.messages.stats(
      rows.items.map(row => row.id),
      MESSAGE_RESULT_DAYS
    );
    return { ...rows, items: rows.items.map(row => toResponse(row, stats)) };
  }

  async schedule(
    input: ScheduleMessageRequestDto
  ): Promise<CampaignMessageResponseDto> {
    const scheduledAt = new Date(input.scheduledAt);
    if (scheduledAt.getTime() <= Date.now()) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.MESSAGE_TIME_PAST
      );
    }
    const variantTemplateId = input.variantTemplateId ?? null;
    const variantPercent = input.variantPercent ?? 0;
    if (!variantTemplateId !== !variantPercent) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.VARIANT_INVALID
      );
    }
    await this.segments.getById(input.segmentId);
    const campaignId = input.campaignId ?? null;
    if (campaignId && !(await this.queries.campaignExists(campaignId))) {
      throw AppException.notFound(
        MARKETING_AUTOMATION_MESSAGES.CAMPAIGN_NOT_FOUND
      );
    }
    const row = await this.messages.create({
      name: input.name.trim(),
      campaignId,
      segmentId: input.segmentId,
      templateId: input.templateId,
      variantTemplateId,
      variantPercent,
      scheduledAt,
      status: CampaignMessageStatus.SCHEDULED,
      createdByUserId: this.context.getUserId(),
    });
    return toResponse(row, []);
  }

  async cancel(id: string): Promise<CampaignMessageResponseDto> {
    const row = await this.messages.findById(id);
    if (!row) {
      throw AppException.notFound(
        MARKETING_AUTOMATION_MESSAGES.MESSAGE_NOT_FOUND
      );
    }
    if (row.status !== CampaignMessageStatus.SCHEDULED) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.MESSAGE_NOT_SCHEDULED
      );
    }
    row.status = CampaignMessageStatus.CANCELLED;
    return toResponse(await this.messages.save(row), []);
  }
}

const toResponse = (
  row: CampaignMessage,
  stats: MessageStats[]
): CampaignMessageResponseDto => {
  const of = (variant: MessageVariant) => {
    const found = stats.find(
      item => item.messageId === row.id && item.variant === variant
    );
    return found
      ? {
          recipients: found.recipients,
          sent: found.sent,
          replied: found.replied,
          converted: found.converted,
        }
      : NO_STATS;
  };
  return CampaignMessageResponseDto.fromEntity(
    row,
    of(MessageVariant.A),
    row.variantTemplateId ? of(MessageVariant.B) : null
  );
};
