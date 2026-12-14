import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { TICKET_MESSAGES } from '../../domain/constant';
import { TicketCategory } from '../../domain/entity';
import {
  TICKET_CATEGORY_REPOSITORY_TOKEN,
  TicketCategoryRepositoryPort,
} from '../../domain/interface';
import {
  SaveTicketCategoryRequestDto,
  TicketCategoryResponseDto,
} from '../dto';

/** Ticket categories and their SLA hours (20.03, 20.04). */
@Injectable()
export class TicketCategoryService {
  constructor(
    @Inject(TICKET_CATEGORY_REPOSITORY_TOKEN)
    private readonly categories: TicketCategoryRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  async findAll(
    shouldIncludeInactive: boolean
  ): Promise<TicketCategoryResponseDto[]> {
    const rows = await this.categories.findAll(shouldIncludeInactive);
    return rows.map(row => TicketCategoryResponseDto.fromEntity(row));
  }

  async create(
    input: SaveTicketCategoryRequestDto
  ): Promise<TicketCategoryResponseDto> {
    const values = await this.prepare(input, null);
    const category = await this.categories.create(values);
    return TicketCategoryResponseDto.fromEntity(category);
  }

  async update(
    id: string,
    input: SaveTicketCategoryRequestDto
  ): Promise<TicketCategoryResponseDto> {
    const category = await this.getById(id);
    Object.assign(category, await this.prepare(input, id));
    return TicketCategoryResponseDto.fromEntity(
      await this.categories.save(category)
    );
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.categories.softDelete(id);
  }

  private async getById(id: string): Promise<TicketCategory> {
    const category = await this.categories.findById(id);
    if (!category)
      throw AppException.notFound(TICKET_MESSAGES.CATEGORY_NOT_FOUND);
    return category;
  }

  private async prepare(
    input: SaveTicketCategoryRequestDto,
    currentId: string | null
  ): Promise<Partial<TicketCategory>> {
    const name = input.name.trim();
    const sameName = await this.categories.findByName(name);
    if (sameName && sameName.id !== currentId) {
      throw AppException.conflict(TICKET_MESSAGES.CATEGORY_NAME_TAKEN);
    }
    if (input.resolveHours < input.responseHours) {
      throw AppException.badRequest(TICKET_MESSAGES.RESOLVE_BEFORE_RESPONSE);
    }
    const assignee = input.defaultAssigneeUserId ?? null;
    if (assignee && !(await this.users.isActiveMember(assignee))) {
      throw AppException.badRequest(TICKET_MESSAGES.ASSIGNEE_INVALID);
    }
    return {
      name,
      responseHours: input.responseHours,
      resolveHours: input.resolveHours,
      defaultAssigneeUserId: assignee,
      isActive: input.isActive ?? true,
    };
  }
}
