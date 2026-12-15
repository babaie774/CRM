import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { LEAD_HISTORY_LIMIT, LEAD_MESSAGES } from '../../domain/constant';
import { Lead } from '../../domain/entity';
import {
  LEAD_HISTORY_REPOSITORY_TOKEN,
  LEAD_LOST_REASON_REPOSITORY_TOKEN,
  LEAD_REPOSITORY_TOKEN,
  LeadHistoryRepositoryPort,
  LeadLostReasonRepositoryPort,
  LeadRepositoryPort,
} from '../../domain/interface';
import { isAssignmentHistory } from '../../domain/util';
import {
  LeadHistoryResponseDto,
  LeadListQueryRequestDto,
  LeadResponseDto,
} from '../dto';

const presentIds = (values: (string | null)[]): string[] => [
  ...new Set(values.filter((value): value is string => Boolean(value))),
];

@Injectable()
export class LeadQueryService {
  constructor(
    @Inject(LEAD_REPOSITORY_TOKEN) private readonly leads: LeadRepositoryPort,
    @Inject(LEAD_HISTORY_REPOSITORY_TOKEN)
    private readonly history: LeadHistoryRepositoryPort,
    @Inject(LEAD_LOST_REASON_REPOSITORY_TOKEN)
    private readonly reasons: LeadLostReasonRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  async findPage(
    query: LeadListQueryRequestDto
  ): Promise<Page<LeadResponseDto>> {
    const page = await this.leads.findPage(
      {
        status: query.status,
        quality: query.quality,
        ownerUserId: query.ownerUserId,
        isUnassigned: query.isUnassigned,
        campaignId: query.campaignId,
        contactId: query.contactId,
        source: query.source,
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async findOne(id: string): Promise<LeadResponseDto> {
    const lead = await this.leads.findById(id);
    if (!lead) throw AppException.notFound(LEAD_MESSAGES.NOT_FOUND);
    return (await this.toResponses([lead]))[0];
  }

  async findHistory(id: string): Promise<LeadHistoryResponseDto[]> {
    if (!(await this.leads.findById(id))) {
      throw AppException.notFound(LEAD_MESSAGES.NOT_FOUND);
    }
    const rows = await this.history.findByLead(id, LEAD_HISTORY_LIMIT);
    const users = await this.users.findNames(
      presentIds(
        rows.flatMap(row =>
          isAssignmentHistory(row.kind)
            ? [row.actorUserId, row.fromValue, row.toValue]
            : [row.actorUserId]
        )
      )
    );
    return rows.map(row => LeadHistoryResponseDto.fromEntity(row, users));
  }

  async toResponses(leads: Lead[]): Promise<LeadResponseDto[]> {
    if (!leads.length) return [];
    const [contacts, users, reasons] = await Promise.all([
      this.contacts.findNames(
        presentIds(
          leads.flatMap(lead => [lead.contactId, lead.referrerContactId])
        )
      ),
      this.users.findNames(presentIds(leads.map(lead => lead.ownerUserId))),
      this.reasons.findAll(),
    ]);
    const names = {
      contacts,
      users,
      reasons: new Map(reasons.map(reason => [reason.id, reason.label])),
    };
    return leads.map(lead => LeadResponseDto.fromEntity(lead, names));
  }
}
