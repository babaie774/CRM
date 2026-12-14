import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthSession, PlatformStaff, Team, User } from './domain/entity';
import {
  PLATFORM_STAFF_REPOSITORY_TOKEN,
  SESSION_REPOSITORY_TOKEN,
  TEAM_REPOSITORY_TOKEN,
  USER_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  PlatformStaffRepository,
  SessionRepository,
  TeamRepository,
  UserRepository,
} from './infra/repository';
import {
  AuthController,
  TeamController,
  UserController,
  UserSupportController,
} from './presentation/controller';
import { PASSWORD_HASHER_PORT, USER_DIRECTORY_PORT } from './use-case/port';
import {
  AuthService,
  PasswordService,
  PlatformStaffSeedService,
  TeamService,
  UserService,
} from './use-case/service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, PlatformStaff, Team, AuthSession]),
    TenantModule,
  ],
  controllers: [
    AuthController,
    UserController,
    UserSupportController,
    TeamController,
  ],
  providers: [
    { provide: PASSWORD_HASHER_PORT, useExisting: PasswordService },
    AuthService,
    PasswordService,
    PlatformStaffSeedService,
    TeamService,
    UserService,
    UserRepository,
    PlatformStaffRepository,
    TeamRepository,
    SessionRepository,
    { provide: USER_REPOSITORY_TOKEN, useExisting: UserRepository },
    {
      provide: PLATFORM_STAFF_REPOSITORY_TOKEN,
      useExisting: PlatformStaffRepository,
    },
    { provide: TEAM_REPOSITORY_TOKEN, useExisting: TeamRepository },
    { provide: SESSION_REPOSITORY_TOKEN, useExisting: SessionRepository },
    { provide: USER_DIRECTORY_PORT, useExisting: UserService },
  ],
  exports: [
    USER_DIRECTORY_PORT,
    PASSWORD_HASHER_PORT,
    PlatformStaffSeedService,
  ],
})
export class IdentityModule {}
