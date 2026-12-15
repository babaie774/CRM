import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

import { REQUEST_ACTOR_KEY, SYSTEM_ACTOR_ID } from '../../domain/constant';
import { RequestActor } from '../../domain/interface';

/**
 * The one place business code reads the tenant and user of the current
 * request or job (multi-tenancy.mdc). The auth guard fills it for HTTP; a
 * queue or cron handler fills it with runAs().
 */
@Injectable()
export class RequestContextService {
  constructor(private readonly cls: ClsService) {}

  setActor(actor: RequestActor): void {
    this.cls.set(REQUEST_ACTOR_KEY, actor);
  }

  findActor(): RequestActor | undefined {
    return this.cls.isActive()
      ? this.cls.get<RequestActor | undefined>(REQUEST_ACTOR_KEY)
      : undefined;
  }

  getActor(): RequestActor {
    const actor = this.findActor();
    if (!actor) {
      throw AppException.unauthorized();
    }
    return actor;
  }

  getUserId(): string {
    return this.getActor().userId;
  }

  /** Tenant of the request; platform staff have none and get 403 here. */
  getTenantId(): string {
    const { tenantId } = this.getActor();
    if (!tenantId) {
      throw AppException.forbidden();
    }
    return tenantId;
  }

  runAs<T>(actor: RequestActor, work: () => Promise<T>): Promise<T> {
    return this.cls.run(() => {
      this.setActor(actor);
      return work();
    });
  }

  /** Background work for one tenant, as the system user with full tenant access. */
  runAsTenantSystem<T>(tenantId: string, work: () => Promise<T>): Promise<T> {
    return this.runAs(
      { userId: SYSTEM_ACTOR_ID, tenantId, role: RoleType.OWNER, packages: [] },
      work
    );
  }
}
