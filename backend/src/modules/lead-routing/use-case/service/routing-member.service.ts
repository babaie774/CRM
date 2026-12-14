import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  LEAD_ROUTING_MESSAGES,
  ROUTING_MAX_MEMBERS,
} from '../../domain/constant';
import {
  LEAD_ROUTING_MEMBER_REPOSITORY_TOKEN,
  LeadRoutingMemberRepositoryPort,
} from '../../domain/interface';
import { RoutingMemberResponseDto, SaveRoutingMemberRequestDto } from '../dto';

const cleanTags = (values: string[]): string[] => [
  ...new Set(values.map(value => value.trim()).filter(Boolean)),
];

/** Experts who take routed leads: skills, cities, cap (03.04–03.06). */
@Injectable()
export class RoutingMemberService {
  constructor(
    @Inject(LEAD_ROUTING_MEMBER_REPOSITORY_TOKEN)
    private readonly members: LeadRoutingMemberRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort
  ) {}

  async findAll(): Promise<RoutingMemberResponseDto[]> {
    const rows = await this.members.findAll();
    const userIds = rows.map(row => row.userId);
    const [names, loads] = await Promise.all([
      this.users.findNames(userIds),
      this.leads.countOpenByOwners(userIds),
    ]);
    return rows.map(row =>
      RoutingMemberResponseDto.fromEntity(
        row,
        names.get(row.userId) ?? null,
        loads.get(row.userId) ?? 0
      )
    );
  }

  /** Adds the user to routing or updates them. */
  async save(
    userId: string,
    input: SaveRoutingMemberRequestDto
  ): Promise<RoutingMemberResponseDto> {
    if (!(await this.users.isActiveMember(userId))) {
      throw AppException.badRequest(LEAD_ROUTING_MESSAGES.USER_INVALID);
    }
    const values = {
      skills: cleanTags(input.skills),
      cities: cleanTags(input.cities),
      maxActiveLeads: input.maxActiveLeads ?? null,
      isAvailable: input.isAvailable ?? true,
    };
    const current = await this.members.findByUserId(userId);
    if (!current && (await this.members.count()) >= ROUTING_MAX_MEMBERS) {
      throw AppException.badRequest(LEAD_ROUTING_MESSAGES.TOO_MANY_MEMBERS);
    }
    const saved = current
      ? await this.members.save(Object.assign(current, values))
      : await this.members.create({ ...values, userId });
    const [names, loads] = await Promise.all([
      this.users.findNames([userId]),
      this.leads.countOpenByOwners([userId]),
    ]);
    return RoutingMemberResponseDto.fromEntity(
      saved,
      names.get(userId) ?? null,
      loads.get(userId) ?? 0
    );
  }

  async remove(userId: string): Promise<void> {
    const member = await this.members.findByUserId(userId);
    if (!member) {
      throw AppException.notFound(LEAD_ROUTING_MESSAGES.MEMBER_NOT_FOUND);
    }
    await this.members.remove(member.id);
  }
}
