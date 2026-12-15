import {
  TENANT_OWNER_SETUP_PORT,
  TenantOwnerSetupPort,
} from '@modules/identity/use-case/port';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import { LicenseService } from './license.service';

export interface OnPremSetupInput {
  name: string;
  slug: string;
  ownerFullName: string;
  ownerPhone: string;
  ownerPassword: string;
  /** The signed license text, when the install script was given one. */
  licenseText: string | null;
}

export type OnPremSetupResult = 'created' | 'already-set-up';

/**
 * First run on a customer's server (23.09, 23.14): the one business and its
 * owner. Runs again safely; once a business exists it changes nothing.
 */
@Injectable()
export class OnPremSetupService {
  private readonly logger = new Logger(OnPremSetupService.name);

  constructor(
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    @Inject(TENANT_OWNER_SETUP_PORT)
    private readonly owners: TenantOwnerSetupPort,
    private readonly licenses: LicenseService
  ) {}

  async ensureOrganization(
    input: OnPremSetupInput
  ): Promise<OnPremSetupResult> {
    if ((await this.tenants.countTenants()) > 0) return 'already-set-up';
    const tenant = await this.tenants.createTenant({
      name: input.name.trim(),
      slug: input.slug,
      contactPhone: input.ownerPhone,
      packages: [],
      maxUsers: 1,
      maxStorageMb: 0,
      maxSmsPerMonth: 0,
      accessEndsAt: null,
    });
    const owner = await this.owners.createOwner({
      tenantId: tenant.id,
      fullName: input.ownerFullName.trim(),
      phone: input.ownerPhone,
      password: input.ownerPassword,
    });
    if (input.licenseText) {
      const status = await this.licenses.uploadLicense(input.licenseText, {
        tenantId: tenant.id,
        userId: owner.userId,
      });
      this.logger.log(`License ${status.license?.licenseId ?? ''} applied`);
    }
    return 'created';
  }
}
