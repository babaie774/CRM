import { ActorAccess } from '@modules/base/request-context/domain/interface';

/**
 * Implemented by the business module that stores custom roles and
 * registered at startup, so the auth guard never imports a business module.
 */
export interface ActorAccessResolver {
  resolve(tenantId: string, userId: string): Promise<ActorAccess | null>;
}
