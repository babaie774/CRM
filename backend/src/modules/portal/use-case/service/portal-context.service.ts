import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

import { PORTAL_ACTOR_KEY } from '../../domain/constant';
import { PortalActor } from '../../domain/interface';

/** The signed-in customer of this request; never the staff actor. */
@Injectable()
export class PortalContextService {
  constructor(private readonly cls: ClsService) {}

  set(actor: PortalActor): void {
    this.cls.set(PORTAL_ACTOR_KEY, actor);
  }

  get(): PortalActor {
    const actor = this.cls.isActive()
      ? this.cls.get<PortalActor | undefined>(PORTAL_ACTOR_KEY)
      : undefined;
    if (!actor) throw AppException.unauthorized();
    return actor;
  }
}
