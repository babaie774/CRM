import { PackageKey } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { PortalActor } from '@modules/portal/domain/interface';
import {
  PORTAL_ACTOR_PORT,
  PortalActorPort,
} from '@modules/portal/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { EDUCATION_MESSAGES } from '../../domain/constant';
import { GuardianLink } from '../../domain/entity';
import {
  STUDENT_RECORD_REPOSITORY_TOKEN,
  StudentRecordRepositoryPort,
} from '../../domain/interface';
import { PortalStudentResponseDto } from '../dto';

import { CaseAccessService } from './case-access.service';

export type PortalPart = 'plans' | 'reports' | 'progress' | 'services';

const PART_FLAG: Record<PortalPart, keyof GuardianLink> = {
  plans: 'canSeePlans',
  reports: 'canSeeReports',
  progress: 'canSeeProgress',
  services: 'canSeeServices',
};

/**
 * Who the signed-in customer is in the education add-on: the student
 * themself, or a parent with per-child switches (21.09, 21.10).
 */
@Injectable()
export class PortalEducationService {
  constructor(
    @Inject(PORTAL_ACTOR_PORT) private readonly actor: PortalActorPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    @Inject(STUDENT_RECORD_REPOSITORY_TOKEN)
    private readonly records: StudentRecordRepositoryPort,
    private readonly access: CaseAccessService,
    private readonly context: RequestContextService
  ) {}

  /** Runs work for the customer's tenant once its add-on is on. */
  async run<T>(work: (actor: PortalActor) => Promise<T>): Promise<T> {
    const actor = this.actor.current();
    const tenant = await this.tenants.findAccessById(actor.tenantId);
    if (!tenant?.isActive || !tenant.packages.includes(PackageKey.EDUCATION)) {
      throw AppException.forbidden(EDUCATION_MESSAGES.PORTAL_FORBIDDEN);
    }
    return this.context.runAsTenantSystem(actor.tenantId, () => work(actor));
  }

  students(): Promise<PortalStudentResponseDto[]> {
    return this.run(async actor => {
      const links = await this.records.listGuardians({
        parentContactId: actor.contactId,
      });
      const contactName = await this.access.contactNames([
        actor.contactId,
        ...links.map(link => link.studentContactId),
      ]);
      return [
        {
          contactId: actor.contactId,
          name: contactName(actor.contactId),
          isSelf: true,
          canSeePlans: true,
          canSeeReports: true,
          canSeeProgress: true,
          canSeeServices: true,
        },
        ...links.map(link => ({
          contactId: link.studentContactId,
          name: contactName(link.studentContactId),
          isSelf: false,
          canSeePlans: link.canSeePlans,
          canSeeReports: link.canSeeReports,
          canSeeProgress: link.canSeeProgress,
          canSeeServices: link.canSeeServices,
        })),
      ];
    });
  }

  /** Inside run(): the student is the customer, or their parent may see this part. */
  async assertPart(
    actor: PortalActor,
    studentId: string,
    part: PortalPart
  ): Promise<void> {
    if (studentId === actor.contactId) return;
    const [link] = await this.records.listGuardians({
      parentContactId: actor.contactId,
      studentContactId: studentId,
    });
    if (!link?.[PART_FLAG[part]]) {
      throw AppException.notFound(EDUCATION_MESSAGES.PORTAL_FORBIDDEN);
    }
  }
}
