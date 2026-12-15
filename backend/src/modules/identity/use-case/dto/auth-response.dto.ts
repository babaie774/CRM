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

export class TwoFactorStatusResponseDto {
  @ApiProperty() isEnabled!: boolean;
  /** The organization requires it for this user's role (12.11 policy). */
  @ApiProperty() isRequired!: boolean;
}

export class TwoFactorSetupResponseDto {
  @ApiProperty({ description: 'Base32 secret to type into the app.' })
  secret!: string;
  @ApiProperty({ description: 'otpauth:// link for a QR code.' })
  otpauthUrl!: string;
}
