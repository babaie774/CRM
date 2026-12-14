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

import { CLINIC_MESSAGES } from '../../domain/constant';
import { ClinicMember, ClinicService } from '../../domain/entity';
import { ClinicRole } from '../../domain/enum';
import {
  CLINIC_SETUP_REPOSITORY_TOKEN,
  ClinicSetupRepositoryPort,
} from '../../domain/interface';
import { NameOf, VisitNames } from '../dto';

const lookup =
  (map: Map<string, string>): NameOf =>
  id =>
    id ? (map.get(id) ?? null) : null;

/**
 * Who is who in the clinic: doctors, reception and who may read clinical
 * data (28.08). Managers run the clinic but read clinical data only when
 * their own member row allows it.
 */
@Injectable()
export class ClinicAccessService {
  constructor(
    @Inject(CLINIC_SETUP_REPOSITORY_TOKEN)
    private readonly setup: ClinicSetupRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  userId(): string {
    return this.context.getUserId();
  }

  isManager(): boolean {
    return TENANT_WIDE_ROLES.includes(this.context.getActor().role as RoleType);
  }

  me(): Promise<ClinicMember | null> {
    return this.setup.findMember(this.userId());
  }

  async canSeeClinical(): Promise<boolean> {
    return Boolean((await this.me())?.canSeeClinical);
  }

  async assertClinical(): Promise<void> {
    if (!(await this.canSeeClinical())) {
      throw AppException.forbidden(CLINIC_MESSAGES.CLINICAL_DENIED);
    }
  }

  async assertDoctor(userId: string): Promise<void> {
    const member = await this.setup.findMember(userId);
    if (member?.role !== ClinicRole.DOCTOR) {
      throw AppException.badRequest(CLINIC_MESSAGES.DOCTOR_INVALID);
    }
  }

  async assertContact(contactId: string): Promise<void> {
    if (!(await this.contacts.exists(contactId))) {
      throw AppException.notFound(CLINIC_MESSAGES.CONTACT_NOT_FOUND);
    }
  }

  async activeService(id: string): Promise<ClinicService> {
    const service = await this.setup.findService(id);
    if (!service)
      throw AppException.notFound(CLINIC_MESSAGES.SERVICE_NOT_FOUND);
    if (!service.isActive) {
      throw AppException.badRequest(CLINIC_MESSAGES.SERVICE_INACTIVE);
    }
    return service;
  }

  findService(id: string): Promise<ClinicService | null> {
    return this.setup.findService(id);
  }

  async userNames(ids: (string | null)[]): Promise<NameOf> {
    return lookup(await this.users.findNames(ids.filter(Boolean) as string[]));
  }

  /** Names of contacts, users and services for a set of rows. */
  async names(
    contactIds: string[],
    userIds: (string | null)[]
  ): Promise<VisitNames> {
    const [contacts, userName, services] = await Promise.all([
      this.contacts.findNames(contactIds),
      this.userNames(userIds),
      this.setup.listServices(false),
    ]);
    return {
      contactName: lookup(contacts),
      userName,
      serviceName: lookup(new Map(services.map(row => [row.id, row.name]))),
    };
  }
}
