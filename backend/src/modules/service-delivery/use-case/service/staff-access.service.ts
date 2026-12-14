import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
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

import { SERVICE_DELIVERY_MESSAGES as M } from '../../domain/constant';

const compact = (ids: (string | null | undefined)[]): string[] => [
  ...new Set(ids.filter((id): id is string => Boolean(id))),
];

/** Who is asking, what they may change, and the names shown in answers. */
@Injectable()
export class StaffAccessService {
  constructor(
    private readonly context: RequestContextService,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  userId(): string {
    return this.context.getUserId();
  }

  isManager(): boolean {
    return TENANT_WIDE_ROLES.includes(this.context.getActor().role);
  }

  /** Managers act on everything; others on what they own. */
  canEdit(ownerUserId: string): boolean {
    return this.isManager() || ownerUserId === this.userId();
  }

  async ensureContact(contactId: string): Promise<void> {
    if (!(await this.contacts.exists(contactId))) {
      throw AppException.notFound(M.CONTACT_NOT_FOUND);
    }
  }

  /** The caller, or a chosen active member when a manager picks one. */
  async ownerFor(userId: string | undefined): Promise<string> {
    if (!userId || userId === this.userId()) return this.userId();
    if (!this.isManager() || !(await this.users.isActiveMember(userId))) {
      throw AppException.badRequest(M.USER_INVALID);
    }
    return userId;
  }

  async ensureMember(userId: string): Promise<void> {
    if (!(await this.users.isActiveMember(userId))) {
      throw AppException.badRequest(M.USER_INVALID);
    }
  }

  userNames(ids: (string | null | undefined)[]): Promise<Map<string, string>> {
    return this.users.findNames(compact(ids));
  }

  contactNames(ids: string[]): Promise<Map<string, string>> {
    return this.contacts.findNames(compact(ids));
  }
}
