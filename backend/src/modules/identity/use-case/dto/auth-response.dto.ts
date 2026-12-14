import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';

import { ApiProperty } from '@nestjs/swagger';

import { AuthSession } from '../../domain/entity';

export class ProfileResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty() fullName!: string;
  @ApiProperty() phone!: string;
  @ApiProperty({ enum: RoleType }) role!: RoleType;
  @ApiProperty({ nullable: true }) tenantId!: string | null;
  @ApiProperty({ nullable: true }) tenantName!: string | null;
  @ApiProperty({ enum: PackageKey, isArray: true }) packages!: PackageKey[];
  @ApiProperty() isPlatformStaff!: boolean;
  /** Platform staff working inside the tenant with its approval (29.06). */
  @ApiProperty() isSupportSession!: boolean;
}

export class SessionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ nullable: true }) userAgent!: string | null;
  @ApiProperty({ nullable: true }) ipAddress!: string | null;
  @ApiProperty() createdAt!: string;
  @ApiProperty() lastUsedAt!: string;
  @ApiProperty() isCurrent!: boolean;

  static fromEntity(
    session: AuthSession,
    currentSessionId: string | null
  ): SessionResponseDto {
    return {
      id: session.id,
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      createdAt: session.createdAt.toISOString(),
      lastUsedAt: session.lastUsedAt.toISOString(),
      isCurrent: session.id === currentSessionId,
    };
  }
}
