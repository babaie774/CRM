import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { DASHBOARD_LIMIT, EDUCATION_MESSAGES } from '../../domain/constant';
import { ServiceCase } from '../../domain/entity';
import {
  SERVICE_CASE_REPOSITORY_TOKEN,
  ServiceCaseRepositoryPort,
} from '../../domain/interface';

export type NameLookup = (id: string | null) => string | null;

/**
 * Who sees which file: managers see all, everyone else only the files whose
 * team they are on, and the students of those files.
 */
@Injectable()
export class CaseAccessService {
  constructor(
    @Inject(SERVICE_CASE_REPOSITORY_TOKEN)
    private readonly cases: ServiceCaseRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  isManager(): boolean {
    return TENANT_WIDE_ROLES.includes(this.context.getActor().role as RoleType);
  }

  userId(): string {
    return this.context.getUserId();
  }

  /** Team filter for lists; undefined for managers. */
  memberFilter(): string | undefined {
    return this.isManager() ? undefined : this.userId();
  }

  isOnTeam(row: ServiceCase, userId: string): boolean {
    return [
      row.counselorUserId,
      row.assistantUserId,
      row.supervisorUserId,
    ].includes(userId);
  }

  async getCase(id: string): Promise<ServiceCase> {
    const row = await this.cases.findById(id);
    const member = this.memberFilter();
    if (!row || (member && !this.isOnTeam(row, member))) {
      throw AppException.notFound(EDUCATION_MESSAGES.CASE_NOT_FOUND);
    }
    return row;
  }

  /** Students of my files; undefined means every student (managers). */
  async myContactIds(): Promise<string[] | undefined> {
    const member = this.memberFilter();
    if (!member) return undefined;
    const rows = await this.cases.findPage(
      { memberUserId: member },
      { page: 1, limit: DASHBOARD_LIMIT }
    );
    return [...new Set(rows.items.map(row => row.contactId))];
  }

  /** The contact exists and, for non-managers, has a file of mine. */
  async assertStudent(contactId: string): Promise<void> {
    const mine = await this.myContactIds();
    const isAllowed = mine
      ? mine.includes(contactId)
      : await this.contacts.exists(contactId);
    if (!isAllowed) {
      throw AppException.notFound(EDUCATION_MESSAGES.CONTACT_NOT_FOUND);
    }
  }

  async assertContact(contactId: string): Promise<void> {
    if (!(await this.contacts.exists(contactId))) {
      throw AppException.notFound(EDUCATION_MESSAGES.CONTACT_NOT_FOUND);
    }
  }

  async assertMembers(ids: (string | null | undefined)[]): Promise<void> {
    for (const id of ids) {
      if (id && !(await this.users.isActiveMember(id))) {
        throw AppException.badRequest(EDUCATION_MESSAGES.USER_NOT_MEMBER);
      }
    }
  }

  async userNames(ids: (string | null)[]): Promise<NameLookup> {
    const names = await this.users.findNames(
      ids.filter((id): id is string => Boolean(id))
    );
    return id => (id ? (names.get(id) ?? null) : null);
  }

  async contactNames(ids: (string | null)[]): Promise<NameLookup> {
    const names = await this.contacts.findNames(
      ids.filter((id): id is string => Boolean(id))
    );
    return id => (id ? (names.get(id) ?? null) : null);
  }
}
