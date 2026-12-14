import { RoleType } from '@modules/base/auth/domain/enum';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  PLATFORM_STAFF_REPOSITORY_TOKEN,
  PlatformStaffRepositoryPort,
} from '../../domain/interface';

import { PasswordService } from './password.service';

const PLATFORM_OWNER_NAME = 'Platform owner';

/** Creates the first platform ADMIN once (npm run seed). */
@Injectable()
export class PlatformStaffSeedService {
  private readonly logger = new Logger(PlatformStaffSeedService.name);

  constructor(
    @Inject(PLATFORM_STAFF_REPOSITORY_TOKEN)
    private readonly staff: PlatformStaffRepositoryPort,
    private readonly passwords: PasswordService
  ) {}

  async ensureAdmin(phone: string, password: string): Promise<void> {
    if (!phone || !password) {
      this.logger.warn(
        'PLATFORM_ADMIN_PHONE or PLATFORM_ADMIN_PASSWORD is empty; nothing to seed'
      );
      return;
    }
    if (await this.staff.findForLogin(phone)) {
      this.logger.log('Platform admin already exists');
      return;
    }
    await this.staff.create({
      fullName: PLATFORM_OWNER_NAME,
      phone,
      role: RoleType.ADMIN,
      passwordHash: await this.passwords.hash(password),
    });
    this.logger.log('Platform admin created');
  }
}
