import { SecurityPolicyModule } from '@modules/security-policy';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  AuthSession,
  PlatformStaff,
  SupportAccess,
  Team,
  User,
} from './domain/entity';
import {
  PLATFORM_STAFF_REPOSITORY_TOKEN,
  SESSION_REPOSITORY_TOKEN,
  SUPPORT_ACCESS_REPOSITORY_TOKEN,
  TEAM_REPOSITORY_TOKEN,
  USER_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  PlatformStaffRepository,
  SessionRepository,
  SupportAccessRepository,
  TeamRepository,
  UserRepository,
} from './infra/repository';
import {
  AuthController,
  SupportAccessController,
  TeamController,
  TwoFactorController,
  UserController,
  UserSupportController,
} from './presentation/controller';
import {
  PASSWORD_HASHER_PORT,
  TENANT_OWNER_SETUP_PORT,
  USER_DIRECTORY_PORT,
} from './use-case/port';
import {
  AuthService,
  PasswordService,
  PlatformStaffSeedService,
  SupportAccessService,
  TeamService,
  TwoFactorService,
  UserService,
} from './use-case/service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      PlatformStaff,
      Team,
      AuthSession,
      SupportAccess,
    ]),
    TenantModule,
    SecurityPolicyModule,
  ],
  controllers: [
    AuthController,
    UserController,
    UserSupportController,
    TeamController,
    SupportAccessController,
    TwoFactorController,
  ],
  providers: [
    { provide: PASSWORD_HASHER_PORT, useExisting: PasswordService },
    AuthService,
    PasswordService,
    PlatformStaffSeedService,
    SupportAccessService,
    TeamService,
    TwoFactorService,
    UserService,
    UserRepository,
    PlatformStaffRepository,
    TeamRepository,
    SessionRepository,
    SupportAccessRepository,
    {
      provide: SUPPORT_ACCESS_REPOSITORY_TOKEN,
      useExisting: SupportAccessRepository,
    },
    { provide: USER_REPOSITORY_TOKEN, useExisting: UserRepository },
    {
      provide: PLATFORM_STAFF_REPOSITORY_TOKEN,
      useExisting: PlatformStaffRepository,
    },
    { provide: TEAM_REPOSITORY_TOKEN, useExisting: TeamRepository },
    { provide: SESSION_REPOSITORY_TOKEN, useExisting: SessionRepository },
    { provide: USER_DIRECTORY_PORT, useExisting: UserService },
    { provide: TENANT_OWNER_SETUP_PORT, useExisting: UserService },
  ],
  exports: [
    USER_DIRECTORY_PORT,
    PASSWORD_HASHER_PORT,
    TENANT_OWNER_SETUP_PORT,
    PlatformStaffSeedService,
  ],
})
export class IdentityModule {}
