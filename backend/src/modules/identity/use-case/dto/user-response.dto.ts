import { RoleType } from '@modules/base/auth/domain/enum';

import { ApiProperty } from '@nestjs/swagger';

import { User } from '../../domain/entity';

export class UserResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() fullName!: string;
  @ApiProperty() phone!: string;
  @ApiProperty({ nullable: true }) email!: string | null;
  @ApiProperty({ enum: RoleType }) role!: RoleType;
  @ApiProperty({ nullable: true }) teamId!: string | null;
  @ApiProperty() isActive!: boolean;
  @ApiProperty({ nullable: true }) lastLoginAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(user: User): UserResponseDto {
    return {
      id: user.id,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      role: user.role,
      teamId: user.teamId,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
    };
  }
}

/** One row of a user picker. */
export class UserOptionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() fullName!: string;
  @ApiProperty({ enum: RoleType }) role!: RoleType;
  @ApiProperty({ nullable: true }) teamId!: string | null;
}
