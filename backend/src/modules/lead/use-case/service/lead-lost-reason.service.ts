import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { LEAD_MAX_REASONS, LEAD_MESSAGES } from '../../domain/constant';
import { LeadLostReason } from '../../domain/entity';
import {
  LEAD_LOST_REASON_REPOSITORY_TOKEN,
  LeadLostReasonRepositoryPort,
} from '../../domain/interface';
import { SaveLostReasonRequestDto } from '../dto';

/** The tenant's own list of reasons a lead dropped out (04.11). */
@Injectable()
export class LeadLostReasonService {
  constructor(
    @Inject(LEAD_LOST_REASON_REPOSITORY_TOKEN)
    private readonly reasons: LeadLostReasonRepositoryPort
  ) {}

  findAll(): Promise<LeadLostReason[]> {
    return this.reasons.findAll();
  }

  async create(input: SaveLostReasonRequestDto): Promise<LeadLostReason> {
    if ((await this.reasons.count()) >= LEAD_MAX_REASONS) {
      throw AppException.badRequest(LEAD_MESSAGES.TOO_MANY_REASONS);
    }
    return this.reasons.create({
      label: input.label.trim(),
      sortOrder: input.sortOrder ?? 0,
      isActive: input.isActive ?? true,
    });
  }

  async update(
    id: string,
    input: SaveLostReasonRequestDto
  ): Promise<LeadLostReason> {
    const reason = await this.getById(id);
    reason.label = input.label.trim();
    if (input.sortOrder !== undefined) reason.sortOrder = input.sortOrder;
    if (input.isActive !== undefined) reason.isActive = input.isActive;
    return this.reasons.save(reason);
  }

  /** Leads that used it keep the id; their reason shows as removed. */
  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.reasons.softDelete(id);
  }

  private async getById(id: string): Promise<LeadLostReason> {
    const reason = await this.reasons.findById(id);
    if (!reason) throw AppException.notFound(LEAD_MESSAGES.REASON_NOT_FOUND);
    return reason;
  }
}
