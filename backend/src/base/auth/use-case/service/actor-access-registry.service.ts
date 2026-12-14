import { ActorAccess } from '@modules/base/request-context/domain/interface';

import { Injectable } from '@nestjs/common';

import { ActorAccessResolver } from '../../domain/interface';

/** Holds the custom-role resolver a business module registers; none = built-in roles only. */
@Injectable()
export class ActorAccessRegistry {
  private resolver: ActorAccessResolver | null = null;

  register(resolver: ActorAccessResolver): void {
    this.resolver = resolver;
  }

  resolve(tenantId: string, userId: string): Promise<ActorAccess | null> {
    return this.resolver
      ? this.resolver.resolve(tenantId, userId)
      : Promise.resolve(null);
  }
}
