import { PackageKey } from '@modules/base/auth/domain/enum';

import { ApiProperty } from '@nestjs/swagger';

import { Tenant } from '../../domain/entity';
import { TenantStatus } from '../../domain/enum';

export class TenantResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() slug!: string;
  @ApiProperty({ enum: PackageKey, isArray: true }) packages!: PackageKey[];
  @ApiProperty({ enum: TenantStatus }) status!: TenantStatus;
  @ApiProperty() maxUsers!: number;
  @ApiProperty() maxStorageMb!: number;
  @ApiProperty() maxSmsPerMonth!: number;
  @ApiProperty({ nullable: true }) contactPhone!: string | null;
  @ApiProperty({ nullable: true }) subscriptionEndsAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(tenant: Tenant): TenantResponseDto {
    return {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      packages: tenant.packages,
      status: tenant.status,
      maxUsers: tenant.maxUsers,
      maxStorageMb: tenant.maxStorageMb,
      maxSmsPerMonth: tenant.maxSmsPerMonth,
      contactPhone: tenant.contactPhone,
      subscriptionEndsAt: tenant.subscriptionEndsAt,
      createdAt: tenant.createdAt.toISOString(),
    };
  }
}
